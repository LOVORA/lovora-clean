import AdminNav from "@/components/admin/admin-nav";
import UserEntitlementsPanel from "@/components/admin/user-entitlements-panel";
import { requireAdminPageAccess } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase-admin";

type UserRow = {
  id: string;
  email: string | null;
  display_name: string | null;
  created_at: string;
};

type EntitlementState = {
  subscriptionPlan: string;
  subscriptionStatus: string;
  subscriptionExpiresAt: string;
  tokenBalance: string;
};

export default async function AdminUsersPage() {
  await requireAdminPageAccess();
  const admin = createAdminClient();

  const { data } = await admin
    .from("profiles")
    .select("id, email, display_name, created_at")
    .order("created_at", { ascending: false })
    .limit(80);

  const users = (data ?? []) as UserRow[];
  const userIds = users.map((user) => user.id);

  const authUsers = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  });

  const metadataMap = new Map<string, Record<string, unknown>>();
  for (const user of authUsers.data?.users ?? []) {
    metadataMap.set(user.id, (user.user_metadata ?? {}) as Record<string, unknown>);
  }

  const { data: balances } =
    userIds.length > 0
      ? await admin
          .from("user_token_balances")
          .select("user_id, balance")
          .in("user_id", userIds)
      : { data: [] };

  const balanceMap = new Map(
    (balances ?? []).map((row) => [row.user_id, row.balance]),
  );

  const initialEntitlements: Record<string, EntitlementState> = {};
  for (const user of users) {
    const meta = metadataMap.get(user.id) ?? {};
    const plan =
      typeof meta.subscription_plan === "string" ? meta.subscription_plan : "free";
    const status =
      typeof meta.subscription_status === "string" ? meta.subscription_status : "active";
    const expires =
      typeof meta.subscription_expires_at === "string" ? meta.subscription_expires_at : "";
    const balance = balanceMap.get(user.id);

    initialEntitlements[user.id] = {
      subscriptionPlan: plan,
      subscriptionStatus: status,
      subscriptionExpiresAt: expires,
      tokenBalance: typeof balance === "number" ? String(balance) : "",
    };
  }

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <AdminNav />

        <section className="mt-6 rounded-[34px] border border-white/10 bg-white/[0.03] p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">
            Users
          </div>
          <h1 className="mt-3 text-3xl font-semibold text-white">
            Plans and token balances
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-white/62">
            Manage subscription plan metadata and token balances for beta users.
          </p>
        </section>

        <section className="mt-8">
          <UserEntitlementsPanel
            initialUsers={users}
            initialEntitlements={initialEntitlements}
          />
        </section>
      </div>
    </main>
  );
}
