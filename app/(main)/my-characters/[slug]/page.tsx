import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import CustomCharacterDetailShell from "@/components/characters/custom-character-detail-shell";
import MyCharacterDeleteButton from "@/components/characters/my-character-delete-button";
import MyCharacterCommunityToggle from "@/components/characters/my-character-community-toggle";
import {
  createSupabaseStorageSigner,
  resolveCharacterPrimaryImage,
} from "@/lib/character-image-assets";
import { buildMyCharacterDetailView } from "@/lib/my-characters/detail-hub";
import type { DbCustomCharacter } from "@/lib/character-repository/custom-characters";
import type { DbCharacterImage } from "@/lib/character-repository/images";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function MyCharacterDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/my-characters/${slug}`)}`);
  }

  const { data: characterRaw, error: characterError } = await supabase
    .from("custom_characters")
    .select("*")
    .eq("slug", slug)
    .eq("user_id", user.id)
    .maybeSingle();

  if (characterError) {
    throw new Error(characterError.message);
  }

  if (!characterRaw) {
    notFound();
  }

  const { data: imageRowsRaw, error: imageError } = await supabase
    .from("character_images")
    .select("*")
    .eq("character_id", characterRaw.id)
    .order("created_at", { ascending: false });

  if (imageError) {
    throw new Error(imageError.message);
  }

  const character = characterRaw as DbCustomCharacter;
  const images = (Array.isArray(imageRowsRaw) ? imageRowsRaw : []) as DbCharacterImage[];
  const detail = buildMyCharacterDetailView({
    character,
    images,
  });
  const signUrl = createSupabaseStorageSigner(supabase as never);
  const resolvedPrimaryImage = await resolveCharacterPrimaryImage({
    rows: images,
    signUrl,
    fallbackUrl: character.primary_image_url,
  });
  const summaryText =
    detail.teaser ||
    detail.description ||
    "A saved custom character with its own continuity, visuals, and private chat flow.";
  const scenarioText =
    detail.scenarioSummary ||
    detail.relationshipLabel ||
    detail.settingLabel ||
    detail.sceneGoalLabel ||
    detail.toneLabel ||
    "No scenario summary saved yet. You can still start chat or continue in Image Studio.";
  const primaryImageUrl =
    resolvedPrimaryImage?.resolvedUrl ?? detail.primaryImageUrl ?? null;

  return (
    <CustomCharacterDetailShell
      title={character.name}
      badgeLabel="My character"
      primaryImageUrl={primaryImageUrl}
      summaryText={summaryText}
      scenarioText={scenarioText}
      visibilityLabel={detail.visibility === "public" ? "Live in Community" : "Private"}
      identitySummary={detail.identitySummary}
      chatHref={`/chat/custom/${character.slug}`}
      imageStudioHref={`/photo-studio/custom/${character.slug}`}
      openCommunityHref={
        detail.visibility === "public" ? `/community/${character.slug}` : null
      }
      backHref="/my-characters"
      backLabel="Back to My Characters"
      topAction={
        <div className="space-y-3">
          {detail.rebuildHref ? (
            <div className="rounded-[20px] border border-white/10 bg-white/[0.04] p-3">
              <div className="text-[11px] uppercase tracking-[0.18em] text-white/52">
                Edit character
              </div>
              <Link
                href={detail.rebuildHref}
                className="mt-2 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/88 transition hover:border-white/20 hover:bg-white/10"
              >
                Open builder
              </Link>
            </div>
          ) : null}
          <MyCharacterCommunityToggle
            slug={character.slug}
            initialVisibility={detail.visibility}
            initialPublicHref={detail.publicShareHref}
            initialCommunityHref={
              detail.visibility === "public" ? `/community/${character.slug}` : null
            }
          />
          <MyCharacterDeleteButton
            characterId={character.id}
            slug={character.slug}
            name={character.name}
          />
        </div>
      }
      accentBadge={
        detail.isLegacyAnime ? (
          <span className="rounded-full border border-rose-400/25 bg-rose-400/15 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-rose-100">
            Legacy style
          </span>
        ) : null
      }
    />
  );
}
