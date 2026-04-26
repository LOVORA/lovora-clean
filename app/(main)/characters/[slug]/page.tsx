import { notFound } from "next/navigation";
import CustomCharacterDetailShell from "@/components/characters/custom-character-detail-shell";
import { getManagedBuiltInCharacterBySlug } from "@/lib/character-admin";
import { pickBestCharacterImageUrl } from "@/lib/image-storage";
import type { Character } from "@/lib/characters";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

function normalizeTags(input: Character | undefined) {
  if (!input) return [];
  return Array.isArray(input.tags)
    ? input.tags.map((tag) => (typeof tag === "string" ? tag : tag.label))
    : [];
}

export default async function ProfessionalCharacterDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();
  const character = await getManagedBuiltInCharacterBySlug(supabase as never, slug);

  if (!character) {
    notFound();
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: imageRowsRaw } = user
    ? await supabase
        .from("character_images")
        .select("public_url, is_primary, image_type, created_at, prompt_input, provider_used")
        .eq("user_id", user.id)
        .eq("character_id", slug)
        .not("public_url", "is", null)
        .order("created_at", { ascending: false })
        .limit(12)
    : { data: [] };

  const imageRows = Array.isArray(imageRowsRaw)
    ? imageRowsRaw.reduce<
        Array<{
          character_id: string;
          public_url: string;
          is_primary: boolean | null;
          image_type: string | null;
          created_at: string | null;
          prompt_input?: Record<string, unknown> | null;
          provider_used?: string | null;
        }>
      >((acc, row) => {
        if (typeof row.public_url !== "string" || !row.public_url.trim()) return acc;

        acc.push({
          character_id: slug,
          public_url: row.public_url,
          is_primary: typeof row.is_primary === "boolean" ? row.is_primary : null,
          image_type: typeof row.image_type === "string" ? row.image_type : null,
          created_at: typeof row.created_at === "string" ? row.created_at : null,
          prompt_input:
            row.prompt_input && typeof row.prompt_input === "object"
              ? (row.prompt_input as Record<string, unknown>)
              : null,
          provider_used:
            typeof row.provider_used === "string" ? row.provider_used : null,
        });

        return acc;
      }, [])
    : [];

  const primaryImageUrl = pickBestCharacterImageUrl(imageRows) ?? character.image;
  const identitySummary = normalizeTags(character).slice(0, 4);

  return (
    <CustomCharacterDetailShell
      title={character.name}
      badgeLabel="Ready-made character"
      primaryImageUrl={primaryImageUrl}
      summaryText={character.description || character.headline}
      scenarioText={character.greeting || character.backstory || character.headline}
      visibilityLabel={character.adminVisibility.chatEnabled ? "Chat available" : "Chat hidden"}
      identitySummary={identitySummary}
      chatHref={`/chat/${character.slug}`}
      imageStudioHref={`/photo-studio/built-in/${character.slug}`}
      backHref="/characters"
      backLabel="Back to Characters"
      topAction={
        <div className="rounded-[20px] border border-white/10 bg-white/[0.04] p-3">
          <div className="text-[11px] uppercase tracking-[0.18em] text-white/52">Status</div>
          <div className="mt-1 text-sm text-white/78">
            {character.role ? `${character.role} character.` : "Ready-made character."}
          </div>
        </div>
      }
    />
  );
}
