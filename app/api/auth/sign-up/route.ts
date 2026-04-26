import { NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { applyRateLimit, readClientIp } from "@/lib/rate-limit";
import { apiError, apiOk } from "@/lib/api-response";
import { trackServerEvent } from "@/lib/analytics";
import { logger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type PendingCookie = {
  name: string;
  value: string;
  options: CookieOptions;
};

export async function POST(request: NextRequest) {
  try {
    const rateClient = await createClient();
    const ip = readClientIp(request.headers);
    const limit = await applyRateLimit({
      client: rateClient as never,
      key: `auth:signup:${ip}`,
      limit: 5,
      windowSeconds: 60,
    });

    if (!limit.allowed) {
      return apiError({
        status: 429,
        error: "Too many sign-up attempts. Please try again shortly.",
        errorCode: "AUTH_RATE_LIMITED",
      });
    }

    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";

    if (!name || !email || !password) {
      return apiError({
        status: 400,
        error: "Name, email, and password are required.",
        errorCode: "AUTH_SIGN_UP_INVALID",
      });
    }

    if (password.length < 8) {
      return apiError({
        status: 400,
        error: "Password must be at least 8 characters.",
        errorCode: "AUTH_PASSWORD_TOO_SHORT",
      });
    }

    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return apiError({
        status: 500,
        error: "Supabase env variables are missing.",
        errorCode: "SUPABASE_ENV_MISSING",
      });
    }

    const pendingCookies: PendingCookie[] = [];

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value;
          },
          set(name: string, value: string, options: CookieOptions) {
            pendingCookies.push({ name, value, options });
          },
          remove(name: string, options: CookieOptions) {
            pendingCookies.push({ name, value: "", options });
          },
        },
      },
    );

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: name,
          subscription_plan: "free",
        },
        emailRedirectTo:
          typeof request.nextUrl?.origin === "string"
            ? `${request.nextUrl.origin}/login`
            : undefined,
      },
    });

    if (error || !data.user) {
      return apiError({
        status: 400,
        error: error?.message || "Could not create account.",
        errorCode: "AUTH_SIGN_UP_FAILED",
      });
    }

    const response = apiOk({
      user: {
        id: data.user.id,
        name,
        email: data.user.email,
      },
    });

    for (const cookie of pendingCookies) {
      response.cookies.set({
        name: cookie.name,
        value: cookie.value,
        ...cookie.options,
      });
    }

    await trackServerEvent({
      eventName: "sign_up",
      userId: data.user.id,
      pagePath: "/sign-up",
      planId: "free",
      metadata: {
        email: data.user.email ?? "",
      },
    });

    return response;
  } catch (error) {
    logger.error("SIGN_UP_ERROR", error);
    return apiError({
      status: 500,
      error: "Failed to create account.",
      errorCode: "AUTH_SIGN_UP_UNEXPECTED",
    });
  }
}
