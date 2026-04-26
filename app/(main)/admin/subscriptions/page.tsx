import AdminNav from "@/components/admin/admin-nav";
import SubscriptionCodesPanel from "@/components/admin/subscription-codes-panel";
import { requireAdminPageAccess } from "@/lib/admin-auth";
import { createAdminClient } from "@/lib/supabase-admin";

type SubscriptionCodeItem = {
  id: string;
  plan_id: string;
  status: string;
  redeemed_by: string | null;
  redeemed_at: string | null;
  expires_at: string | null;
  subscribestar_subscription_id: string | null;
  subscribestar_customer_id: string | null;
  created_at: string;
};

export default async function AdminSubscriptionsPage() {
  await requireAdminPageAccess();
  const admin = createAdminClient();

  const { data } = await admin
    .from("subscription_codes")
    .select(
      "id, plan_id, status, redeemed_by, redeemed_at, expires_at, subscribestar_subscription_id, subscribestar_customer_id, created_at",
    )
    .order("created_at", { ascending: false })
    .limit(60);

  const codes = (data ?? []) as SubscriptionCodeItem[];

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-6xl px-6 py-10">
        <AdminNav />

        <section className="mt-6 rounded-[34px] border border-white/10 bg-white/[0.03] p-6">
          <div className="text-[11px] uppercase tracking-[0.2em] text-white/38">
            Subscriptions
          </div>
          <h1 className="mt-3 text-3xl font-semibold text-white">
            Subscribestar access codes
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-white/62">
            Generate one-time access codes and keep track of redeemed subscriptions for
            the beta window.
          </p>
        </section>

        <section className="mt-8">
          <SubscriptionCodesPanel initialCodes={codes} />
        </section>
      </div>
    </main>
  );
}
