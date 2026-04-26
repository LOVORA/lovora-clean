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

    const rateClient = await createClient();
    const ip = readClientIp(request.headers);
    const limit = await applyRateLimit({
      client: rateClient as never,
      key: `auth:login:${ip}`,
      limit: 8,
      windowSeconds: 60,
    });

    if (!limit.allowed) {
      return apiError({
        status: 429,
        error: "Too many attempts. Please try again shortly.",
        errorCode: "AUTH_RATE_LIMITED",
      });
    }

    const body = (await request.json().catch(() => ({}))) as {
      email?: string;
      password?: string;
    };

    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";

    if (!email || !password) {
      return apiError({
        status: 400,
        error: "Email and password are required.",
        errorCode: "AUTH_LOGIN_INVALID",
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

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      return apiError({
        status: 401,
        error: error?.message || "Invalid email or password.",
        errorCode: "AUTH_LOGIN_FAILED",
      });
    }

    const response = apiOk({
      user: {
        id: data.user.id,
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
      eventName: "login_success",
      userId: data.user.id,
      pagePath: "/login",
      planId: typeof data.user.user_metadata?.subscription_plan === "string"
        ? data.user.user_metadata.subscription_plan
        : "free",
      metadata: {
        email: data.user.email ?? "",
      },
    });

    return response;
  } catch (error) {
    logger.error("LOGIN_ROUTE_ERROR", error);
    return apiError({
      status: 500,
      error: error instanceof Error ? error.message : "Failed to sign in.",
      errorCode: "AUTH_LOGIN_UNEXPECTED",
    });
  }
}
