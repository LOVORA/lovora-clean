import { NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { apiError, apiOk } from "@/lib/api-response";
import { trackServerEvent } from "@/lib/analytics";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

type PendingCookie = {
  name: string;
  value: string;
  options: CookieOptions;
};

export async function POST(request: NextRequest) {
  try {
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

    const {
      data: { user },
    } = await supabase.auth.getUser();

    await supabase.auth.signOut();

    const response = apiOk();

    for (const cookie of pendingCookies) {
      response.cookies.set({
        name: cookie.name,
        value: cookie.value,
        ...cookie.options,
      });
    }

    await trackServerEvent({
      eventName: "logout",
      userId: user?.id ?? null,
      pagePath: "/logout",
      planId: typeof user?.user_metadata?.subscription_plan === "string"
        ? user.user_metadata.subscription_plan
        : null,
    });

    return response;
  } catch (error) {
    logger.error("LOGOUT_ROUTE_ERROR", error);
    return apiError({
      status: 500,
      error: "Failed to sign out.",
      errorCode: "AUTH_LOGOUT_FAILED",
    });
  }
}
