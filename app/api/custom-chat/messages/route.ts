import { buildMonetizationSnapshot } from "@/lib/monetization";
import { trackServerEvent } from "@/lib/analytics";
import {
  buildMessageLimitPayload,
  countMonthlyUserMessages,
  hasReachedMonthlyMessageLimit,
} from "@/lib/monetization-usage";
import { getCustomCharacterVisibility } from "@/lib/character-admin";
import { createClient } from "@/lib/supabase/server";
import { resolvePlanId } from "@/lib/monetization";
import { apiError, apiOk } from "@/lib/api-response";
import { logger } from "@/lib/logger";

function clean(value?: string | null) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : "";
}

function logLimitCheckFailure(error: unknown) {
  logger.warn("CUSTOM_CHAT_MESSAGE_LIMIT_CHECK_FAILED", { error });
}

async function requireOwnedConversation(
  conversationId: string,
  userId: string,
  supabase: Awaited<ReturnType<typeof createClient>>,
) {
  const { data, error } = await supabase
    .from("custom_conversations")
    .select("id, user_id, custom_character_id")
    .eq("id", conversationId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Conversation not found for the current account.");
  }

  return data;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const conversationId = clean(url.searchParams.get("conversationId"));

    if (!conversationId) {
      return apiError({
        status: 400,
        error: "conversationId is required.",
        errorCode: "CONVERSATION_ID_REQUIRED",
      });
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return apiError({
        status: 401,
        error: "Authentication required.",
        errorCode: "AUTH_REQUIRED",
      });
    }

    await requireOwnedConversation(conversationId, user.id, supabase);

    const { data, error } = await supabase
      .from("custom_messages")
      .select("*")
      .eq("user_id", user.id)
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true });

    if (error) {
      return apiError({
        status: 500,
        error: error.message,
        errorCode: "CUSTOM_MESSAGES_FETCH_FAILED",
      });
    }

    return apiOk({
      ok: true,
      messages: data ?? [],
    });
  } catch (error) {
    logger.error("CUSTOM_CHAT_MESSAGES_GET_FAILED", { error });
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Could not load messages.",
      errorCode: "CUSTOM_MESSAGES_GET_FAILED",
    });
  }
}

export async function POST(request: Request) {
  try {
    const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const conversationId =
      typeof raw?.conversationId === "string" ? clean(raw.conversationId) : "";
    const role =
      raw?.role === "assistant" ? "assistant" : raw?.role === "user" ? "user" : null;
    const content = typeof raw?.content === "string" ? clean(raw.content) : "";

    if (!conversationId || !role || !content) {
      return apiError({
        status: 400,
        error: "conversationId, role, and content are required.",
        errorCode: "CUSTOM_MESSAGE_FIELDS_REQUIRED",
      });
    }

    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return apiError({
        status: 401,
        error: "Authentication required.",
        errorCode: "AUTH_REQUIRED",
      });
    }

    const conversation = await requireOwnedConversation(conversationId, user.id, supabase);
    const planId = resolvePlanId(user);

    if (typeof conversation.custom_character_id === "string" && conversation.custom_character_id) {
      const { data: characterRow, error: characterError } = await supabase
        .from("custom_characters")
        .select("payload")
        .eq("id", conversation.custom_character_id)
        .maybeSingle();

      if (characterError) {
        return apiError({
          status: 500,
          error: characterError.message,
          errorCode: "CUSTOM_CHARACTER_FETCH_FAILED",
        });
      }

      if (!characterRow || !getCustomCharacterVisibility(characterRow.payload).chatEnabled) {
        return apiError({
          status: 404,
          error: "Character not available for chat.",
          errorCode: "CUSTOM_CHARACTER_CHAT_UNAVAILABLE",
        });
      }

      const visibility = getCustomCharacterVisibility(characterRow.payload);
      const payloadVisibility =
        typeof characterRow.payload?.visibility === "string"
          ? clean(characterRow.payload.visibility)
          : "";
      if (
        planId === "free" &&
        (payloadVisibility !== "public" ||
          (!visibility.showInCommunityList && !visibility.showInProfessionalList))
      ) {
        return apiError({
          status: 403,
          error: "PLAN_UPGRADE_REQUIRED",
          errorCode: "PLAN_UPGRADE_REQUIRED",
          message:
            "Free plan access is limited to professional and public community characters.",
        });
      }
    }

    if (role === "user") {
      try {
        const messagesThisMonth = await countMonthlyUserMessages({
          client: supabase as never,
          userId: user.id,
        });
        const monetization = buildMonetizationSnapshot({
          user,
          usage: {
            characterCount: 0,
            conversationCount: 0,
            publicCharacterCount: 0,
            rerollsThisMonth: 0,
            messagesThisMonth,
          },
        });

        if (hasReachedMonthlyMessageLimit(monetization)) {
          return Response.json(buildMessageLimitPayload(monetization), {
            status: 403,
          });
        }
      } catch (error) {
        logLimitCheckFailure(error);
      }
    }

    const { data, error } = await supabase
      .from("custom_messages")
      .insert({
        conversation_id: conversationId,
        user_id: user.id,
        role,
        content,
      })
      .select("*")
      .single();

    if (error || !data) {
      return apiError({
        status: 500,
        error: error?.message || "Could not save message.",
        errorCode: "CUSTOM_MESSAGE_SAVE_FAILED",
      });
    }

    await supabase
      .from("custom_conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", conversationId)
      .eq("user_id", user.id);

    if (role === "user") {
      await trackServerEvent({
        eventName: "chat_message_sent",
        userId: user.id,
        pagePath: `/chat/custom/${conversation.custom_character_id}`,
        planId,
        metadata: {
          conversationId,
          characterId: conversation.custom_character_id,
          source: "custom",
        },
      });
    }

    return apiOk({
      message: data,
    });
  } catch (error) {
    logger.error("CUSTOM_CHAT_MESSAGES_POST_FAILED", { error });
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Could not save message.",
      errorCode: "CUSTOM_MESSAGES_POST_FAILED",
    });
  }
}
