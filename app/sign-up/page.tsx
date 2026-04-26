import { Suspense } from "react";
import LovoraLogo from "@/components/brand/lovora-logo";
import SignUpForm from "@/components/auth/signup-form";
import { sanitizeNextPath } from "@/lib/navigation";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

type SignUpPageProps = {
  searchParams?: Promise<{
    next?: string;
    redirectTo?: string;
  }>;
};

async function SignUpContent({ searchParams }: SignUpPageProps) {
  const params = (await searchParams) ?? {};
  const nextPath = sanitizeNextPath(params.next ?? params.redirectTo ?? "/my-characters");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(nextPath);
  }

  return (
    <main className="min-h-screen bg-neutral-950 px-6 py-16 text-white">
      <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/5 p-8">
        <LovoraLogo
          className="mb-6 gap-0"
          imageClassName="h-16 w-[210px]"
          subtitle="Create your account"
          priority
        />
        <h1 className="text-3xl font-semibold tracking-tight">Create your account</h1>
        <p className="mt-3 text-sm text-white/65">
          Start building and exploring characters inside Lovora.
        </p>

        <div className="mt-8">
          <SignUpForm />
        </div>
        <div className="mt-6 flex flex-wrap gap-4 text-xs uppercase tracking-[0.18em] text-white/45">
          <Link href="/policies" className="transition hover:text-white">
            Policies
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function SignUpPage(props: SignUpPageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-neutral-950 px-6 py-16 text-white">
          <div className="mx-auto max-w-md rounded-3xl border border-white/10 bg-white/5 p-8">
            <div className="text-sm text-white/70">Loading...</div>
          </div>
        </main>
      }
    >
      <SignUpContent {...props} />
    </Suspense>
  );
}
