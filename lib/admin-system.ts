import { createAdminClient } from "@/lib/supabase-admin";

export type SystemCheck = {
  id: string;
  label: string;
  status: "ok" | "missing" | "degraded";
  detail: string;
};

function checkEnv(name: string, label: string): SystemCheck {
  const value = process.env[name]?.trim();
  return value
    ? { id: name, label, status: "ok", detail: "Configured" }
    : { id: name, label, status: "missing", detail: "Missing environment variable" };
}

export async function getSystemChecks() {
  const checks: SystemCheck[] = [
    checkEnv("NEXT_PUBLIC_SUPABASE_URL", "Supabase URL"),
    checkEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "Supabase anon key"),
    checkEnv("SUPABASE_SERVICE_ROLE_KEY", "Supabase service role"),
    checkEnv("OPENROUTER_API_KEY", "OpenRouter API key"),
    checkEnv("RUNWARE_API_KEY", "Runware API key"),
    checkEnv("SUBSCRIBESTAR_WEBHOOK_SECRET", "Subscribestar webhook secret"),
    checkEnv("ADMIN_USER_IDS", "Admin allowlist"),
  ];

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return checks;
  }

  try {
    const admin = createAdminClient();
    const [{ error: authError }, { error: storageError }, { error: rateLimitError }] =
      await Promise.all([
        admin.auth.admin.listUsers({ page: 1, perPage: 1 }),
        admin.storage.listBuckets(),
        admin.from("rate_limits").select("key", { head: true, count: "exact" }).limit(1),
      ]);

    checks.push({
      id: "supabase-auth-admin",
      label: "Supabase auth admin",
      status: authError ? "degraded" : "ok",
      detail: authError?.message ?? "Admin auth reachable",
    });
    checks.push({
      id: "supabase-storage",
      label: "Supabase storage",
      status: storageError ? "degraded" : "ok",
      detail: storageError?.message ?? "Storage reachable",
    });
    checks.push({
      id: "rate-limit-storage",
      label: "Rate limit storage",
      status: rateLimitError ? "degraded" : "ok",
      detail: rateLimitError?.message ?? "Rate limit table reachable",
    });
  } catch (error) {
    checks.push({
      id: "admin-client",
      label: "Admin client",
      status: "degraded",
      detail: error instanceof Error ? error.message : "Admin client unavailable",
    });
  }

  return checks;
}
