import Link from "next/link";
import { notFound } from "next/navigation";
import CustomCharacterDetailShell from "@/components/characters/custom-character-detail-shell";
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

export default async function CommunityCharacterDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: characterRaw, error: characterError } = await supabase
    .from("custom_characters")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();

  if (characterError) {
    throw new Error(characterError.message);
  }

  if (!characterRaw) {
    notFound();
  }

  const character = characterRaw as DbCustomCharacter;

  const { data: imageRowsRaw, error: imageError } = await supabase
    .from("character_images")
    .select("*")
    .eq("character_id", character.id)
    .order("created_at", { ascending: false });

  if (imageError) {
    throw new Error(imageError.message);
  }

  const images = (Array.isArray(imageRowsRaw) ? imageRowsRaw : []) as DbCharacterImage[];
  const detail = buildMyCharacterDetailView({
    character,
    images,
  });

  if (detail.visibility !== "public") {
    notFound();
  }

  const signUrl = createSupabaseStorageSigner(supabase as never);
  const resolvedPrimaryImage = await resolveCharacterPrimaryImage({
    rows: images,
    signUrl,
    fallbackUrl: character.primary_image_url,
  });
  const summaryText =
    detail.teaser ||
    detail.description ||
    "A public community character ready to open, chat with, and keep exploring.";
  const scenarioText =
    detail.scenarioSummary ||
    detail.relationshipLabel ||
    detail.settingLabel ||
    detail.sceneGoalLabel ||
    detail.toneLabel ||
    "This character is live in Community and ready to open right away.";

  return (
    <CustomCharacterDetailShell
      title={character.name}
      badgeLabel="Community character"
      primaryImageUrl={resolvedPrimaryImage?.resolvedUrl ?? detail.primaryImageUrl ?? null}
      summaryText={summaryText}
      scenarioText={scenarioText}
      visibilityLabel="Live in Community"
      identitySummary={detail.identitySummary}
      chatHref={`/chat/custom/${character.slug}`}
      imageStudioHref={`/photo-studio/custom/${character.slug}`}
      openCommunityHref={`/community/${character.slug}`}
      backHref="/community"
      backLabel="Back to Community"
      topAction={
        user && user.id === character.user_id ? (
          <div className="rounded-[20px] border border-cyan-400/18 bg-cyan-400/10 p-3">
            <div className="text-[11px] uppercase tracking-[0.18em] text-cyan-100/72">
              Creator controls
            </div>
            <div className="mt-1 text-sm text-white/72">
              Already live in Community.
            </div>
            <Link
              href={`/my-characters/${character.slug}`}
              className="mt-2 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/88 transition hover:border-white/20 hover:bg-white/10"
            >
              Open character controls
            </Link>
          </div>
        ) : null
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
