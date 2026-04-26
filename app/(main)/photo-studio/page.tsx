import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  createSupabaseStorageSigner,
  resolveCharacterImageMap,
} from "@/lib/character-image-assets";
import {
  getCustomCharacterVisibility,
  listManagedBuiltInCharacters,
} from "@/lib/character-admin";
import { createClient } from "@/lib/supabase/server";

type CustomCharacterRow = {
  id: string;
  slug: string;
  name: string;
  headline: string | null;
  payload: Record<string, unknown> | null;
  primary_image_url: string | null;
  updated_at: string | null;
  user_id: string | null;
};

type CustomConversationRow = {
  custom_character_id: string;
  updated_at: string | null;
};

type BuiltInConversationRow = {
  character_slug: string;
  updated_at: string;
};

type StudioSessionRow = {
  built_in_character_slug: string | null;
  custom_character_id: string | null;
  updated_at: string | null;
};

type ImageRow = {
  character_id: string | null;
  storage_bucket?: string | null;
  storage_path?: string | null;
  public_url: string | null;
  is_primary?: boolean | null;
  image_type?: string | null;
  created_at?: string | null;
};

type StudioCard = {
  id: string;
  slug: string;
  name: string;
  headline: string;
  imageUrl: string | null;
  href: string;
  source: "my_character" | "community" | "professional";
  updatedAt: string | null;
  photoCount: number;
};

function formatRelativeDate(value: string | null) {
  if (!value) return "Recently";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently";

  const diffMs = Date.now() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) return "Just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function getSourceLabel(source: StudioCard["source"]) {
  switch (source) {
    case "my_character":
      return "Your Character";
    case "community":
      return "Community";
    default:
      return "Professional";
  }
}

function getDetailHref(item: StudioCard) {
  switch (item.source) {
    case "my_character":
      return `/my-characters/${item.slug}`;
    case "community":
      return `/community/${item.slug}`;
    default:
      return `/characters/${item.slug}`;
  }
}

function getChatHref(item: StudioCard) {
  return item.source === "professional" ? `/chat/${item.slug}` : `/chat/custom/${item.slug}`;
}

function StudioCardAction({
  href,
  label,
  tone = "default",
}: {
  href: string;
  label: string;
  tone?: "default" | "primary";
}) {
  return (
    <Link
      href={href}
      className={
        tone === "primary"
          ? "inline-flex h-11 min-w-[90px] items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-black transition hover:opacity-90"
          : "inline-flex h-11 min-w-[90px] items-center justify-center rounded-full border border-white/10 bg-white/5 px-5 text-sm font-medium text-white/78 transition hover:border-white/20 hover:bg-white/10 hover:text-white"
      }
    >
      {label}
    </Link>
  );
}

function StudioCharacterCard({ item }: { item: StudioCard }) {
  const sourceLabel = getSourceLabel(item.source);
  const savedLabel = item.photoCount === 1 ? "1 saved" : `${item.photoCount} saved`;
  const updatedLabel = formatRelativeDate(item.updatedAt);

  return (
    <article
      className="group flex min-h-[620px] flex-col overflow-hidden rounded-[30px] border border-white/10 bg-[#080c19] shadow-[0_24px_90px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-1 hover:border-white/18 hover:shadow-[0_28px_100px_rgba(0,0,0,0.34)]"
    >
      <Link
        href={item.href}
        className="relative block h-[340px] overflow-hidden bg-gradient-to-br from-fuchsia-500/16 via-slate-900 to-cyan-500/14"
      >
        {item.imageUrl ? (
          <>
            <Image
              src={item.imageUrl}
              alt=""
              fill
              unoptimized
              aria-hidden="true"
              className="scale-125 object-cover object-center opacity-22 blur-[44px] saturate-75"
              sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
            />
            <div className="absolute inset-0 bg-[#080c19]/18" />
            <Image
              src={item.imageUrl}
              alt={item.name}
              fill
              unoptimized
              className="p-1 object-contain object-center drop-shadow-[0_18px_40px_rgba(0,0,0,0.28)] transition duration-700 group-hover:scale-[1.015]"
              sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
            />
          </>
        ) : (
          <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(217,70,239,0.16),transparent_42%)]">
            <div className="flex h-24 w-24 items-center justify-center rounded-[28px] border border-white/10 bg-black/30 text-3xl font-semibold text-white/90 shadow-[0_18px_60px_rgba(0,0,0,0.28)]">
              {item.name.slice(0, 1)}
            </div>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgba(5,8,22,0.18),transparent_42%)]" />
        <div className="absolute right-4 top-4 rounded-full border border-white/10 bg-black/38 px-3 py-1 text-xs font-medium text-white/82 shadow-[0_10px_30px_rgba(0,0,0,0.25)] backdrop-blur-md">
          {savedLabel}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-white/68">
            {sourceLabel}
          </span>
          {item.source !== "professional" ? (
            <span className="rounded-full border border-cyan-400/18 bg-cyan-400/8 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-cyan-100/78">
              Public
            </span>
          ) : null}
        </div>

        <div className="mt-5">
          <Link
            href={item.href}
            className="text-2xl font-semibold tracking-tight text-white transition hover:text-cyan-100"
          >
            {item.name}
          </Link>
          <div className="mt-2 text-sm text-white/48">{updatedLabel}</div>
        </div>

        <p className="mt-5 line-clamp-3 text-sm leading-7 text-white/68">
          {item.headline}
        </p>

        <div className="mt-auto pt-6">
          <div className="mb-5 border-t border-white/10" />
          <div className="flex flex-wrap gap-3">
            <StudioCardAction href={getDetailHref(item)} label="View" />
            <StudioCardAction href={getChatHref(item)} label="Chat" tone="primary" />
            <StudioCardAction href={item.href} label="Studio" />
          </div>
        </div>
      </div>
    </article>
  );
}

export default async function PhotoStudioHomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/photo-studio");
  }

  const signUrl = createSupabaseStorageSigner(supabase as never);
  const builtInCharacters = await listManagedBuiltInCharacters(supabase as never);
  const builtInCharacterMap = new Map(
    builtInCharacters.map((character) => [character.slug, character] as const),
  );

  const { data: customConversationRowsRaw, error: customConversationError } =
    await supabase
      .from("custom_conversations")
      .select("custom_character_id, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

  if (customConversationError) {
    throw new Error(customConversationError.message);
  }

  const customConversationRows =
    (customConversationRowsRaw ?? []) as CustomConversationRow[];
  const latestCustomConversationById = new Map<string, string | null>();
  for (const row of customConversationRows) {
    if (!row.custom_character_id || latestCustomConversationById.has(row.custom_character_id)) {
      continue;
    }
    latestCustomConversationById.set(row.custom_character_id, row.updated_at ?? null);
  }

  const { data: studioSessionRowsRaw, error: studioSessionError } = await supabase
    .from("studio_sessions")
    .select("built_in_character_slug, custom_character_id, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (studioSessionError) {
    throw new Error(studioSessionError.message);
  }

  const latestCustomStudioSessionById = new Map<string, string | null>();
  const latestBuiltInStudioSessionBySlug = new Map<string, string | null>();
  for (const row of (studioSessionRowsRaw ?? []) as StudioSessionRow[]) {
    if (row.custom_character_id && !latestCustomStudioSessionById.has(row.custom_character_id)) {
      latestCustomStudioSessionById.set(row.custom_character_id, row.updated_at ?? null);
    }
    if (
      row.built_in_character_slug &&
      !latestBuiltInStudioSessionBySlug.has(row.built_in_character_slug)
    ) {
      latestBuiltInStudioSessionBySlug.set(row.built_in_character_slug, row.updated_at ?? null);
    }
  }

  const { data: builtInConversationsRaw, error: builtInConversationError } =
    await supabase
      .from("conversations")
      .select("character_slug, updated_at")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

  if (builtInConversationError) {
    throw new Error(builtInConversationError.message);
  }

  const latestBuiltInBySlug = new Map<string, BuiltInConversationRow>();
  for (const row of (builtInConversationsRaw ?? []) as BuiltInConversationRow[]) {
    if (!row.character_slug || latestBuiltInBySlug.has(row.character_slug)) continue;
    if (!builtInCharacterMap.get(row.character_slug)?.adminVisibility.showInPhotoStudio) {
      continue;
    }
    latestBuiltInBySlug.set(row.character_slug, row);
  }

  const { data: imageRowsRaw } = await supabase
    .from("character_images")
    .select(
      "character_id, storage_bucket, storage_path, public_url, is_primary, image_type, created_at",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const imageRows = (imageRowsRaw ?? []) as ImageRow[];
  const latestImageActivityByCharacterId = new Map<string, string | null>();
  for (const row of imageRows) {
    if (!row.character_id || latestImageActivityByCharacterId.has(row.character_id)) continue;
    latestImageActivityByCharacterId.set(row.character_id, row.created_at ?? null);
  }

  const customIds = Array.from(
    new Set([
      ...latestCustomConversationById.keys(),
      ...latestCustomStudioSessionById.keys(),
      ...Array.from(latestImageActivityByCharacterId.keys()).filter(
        (characterId) => !builtInCharacterMap.has(characterId),
      ),
    ]),
  );

  const { data: customRowsRaw, error: customError } =
    customIds.length > 0
      ? await supabase
          .from("custom_characters")
          .select("id, slug, name, headline, payload, primary_image_url, updated_at, user_id")
          .in("id", customIds)
      : { data: [], error: null };

  if (customError) {
    throw new Error(customError.message);
  }

  const customRows = (customRowsRaw ?? []) as CustomCharacterRow[];
  const builtInSlugs = Array.from(
    new Set([
      ...latestBuiltInBySlug.keys(),
      ...latestBuiltInStudioSessionBySlug.keys(),
      ...Array.from(latestImageActivityByCharacterId.keys()).filter((characterId) =>
        builtInCharacterMap.has(characterId),
      ),
    ]),
  ).filter((slug) => builtInCharacterMap.get(slug)?.adminVisibility.showInPhotoStudio);

  const allCharacterIds = [...customRows.map((row) => row.id), ...builtInSlugs];
  const relevantImageRows = imageRows.filter(
    (row) => Boolean(row.character_id) && allCharacterIds.includes(String(row.character_id)),
  );

  const imageMap = await resolveCharacterImageMap({
    rows: relevantImageRows,
    signUrl,
    fallbackByCharacterId: new Map([
      ...customRows.map((row) => [row.id, row.primary_image_url ?? null] as const),
      ...builtInSlugs.map(
        (slug) => [slug, builtInCharacterMap.get(slug)?.image ?? null] as const,
      ),
    ]),
  });

  const photoCounts = relevantImageRows.reduce((map, row) => {
    if (!row.character_id) return map;
    map.set(row.character_id, (map.get(row.character_id) ?? 0) + 1);
    return map;
  }, new Map<string, number>());

  const customCards: StudioCard[] = customRows
    .map((row) => {
      const visibility = getCustomCharacterVisibility(row.payload);
      if (!visibility.showInPhotoStudio) return null;

      return {
        id: row.id,
        slug: row.slug,
        name: row.name,
        headline:
          row.headline?.trim() ||
          (row.user_id === user.id
            ? "Your custom character is ready for fresh studio shots."
            : "A saved community character ready for more photos."),
        imageUrl: imageMap.get(row.id) ?? null,
        href: `/photo-studio/custom/${row.slug}`,
        source: row.user_id === user.id ? "my_character" : "community",
        updatedAt:
          latestImageActivityByCharacterId.get(row.id) ??
          latestCustomStudioSessionById.get(row.id) ??
          latestCustomConversationById.get(row.id) ??
          row.updated_at ??
          null,
        photoCount: photoCounts.get(row.id) ?? 0,
      };
    })
    .filter((item): item is StudioCard => item !== null);

  const builtInCards = builtInSlugs
    .map<StudioCard | null>((slug) => {
      const character = builtInCharacterMap.get(slug);
      const conversation = latestBuiltInBySlug.get(slug);
      if (!character || !conversation) return null;

      return {
        id: slug,
        slug,
        name: character.name,
        headline:
          character.headline || "A professional character unlocked through your existing chats.",
        imageUrl: imageMap.get(slug) ?? character.image,
        href: `/photo-studio/built-in/${slug}`,
        source: "professional" as const,
        updatedAt:
          latestImageActivityByCharacterId.get(slug) ??
          latestBuiltInStudioSessionBySlug.get(slug) ??
          conversation?.updated_at ??
          null,
        photoCount: photoCounts.get(slug) ?? 0,
      };
    })
    .filter((item): item is StudioCard => item !== null);

  const allCards = [...customCards, ...builtInCards].sort((left, right) => {
    const leftTime = left.updatedAt ? new Date(left.updatedAt).getTime() : 0;
    const rightTime = right.updatedAt ? new Date(right.updatedAt).getTime() : 0;
    return rightTime - leftTime;
  });

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="mx-auto max-w-[110rem] px-6 py-10">
        <section className="relative overflow-hidden rounded-[36px] border border-white/10 bg-[linear-gradient(135deg,rgba(217,70,239,0.12),rgba(255,255,255,0.05),rgba(34,211,238,0.08))] p-8 shadow-[0_24px_90px_rgba(0,0,0,0.26)]">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(217,70,239,0.18),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(34,211,238,0.12),transparent_24%)]" />
          <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <div className="inline-flex rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs uppercase tracking-[0.24em] text-cyan-200">
                Photo Studio
              </div>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-5xl">
                Select a character with an active conversation
              </h1>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-white/60 md:text-base">
                Only characters with a started chat appear here. Pick the one you want, then build a new photo by choosing an outfit, pose, and background while the same face and body stay locked.
              </p>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-cyan-100/72">
                The first generation stays free. Rerolls and variations spend tokens from your monthly plan balance.
              </p>
            </div>

            <div className="rounded-[28px] border border-white/10 bg-black/20 p-6 backdrop-blur">
              <div className="text-[11px] uppercase tracking-[0.22em] text-cyan-200/75">
                Studio routing
              </div>
              <div className="mt-4 space-y-3 text-sm leading-7 text-white/68">
                <p>Photo Studio now focuses on safe lifestyle and fashion image generation.</p>
                <p>Each shot is built from outfit, pose, and background selections.</p>
                <p>The first output is free, while rerolls explain when and why a token is spent.</p>
                <p>Adult Photos stay visible in the character studio as a disabled coming-soon area.</p>
                <p>Every saved image lands inside the same character archive in Collection.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-6 shadow-[0_20px_80px_rgba(0,0,0,0.22)]">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-white/42">
                Started conversations only
              </div>
              <h2 className="mt-3 text-2xl font-semibold text-white">
                Studio-ready characters
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/60">
                Professional, community, and your own characters all appear here once a conversation exists on your account.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/chats"
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
              >
                Open Chats
              </Link>
              <Link
                href="/collection"
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85 transition hover:border-white/20 hover:bg-white/10"
              >
                Open Collection
              </Link>
            </div>
          </div>

          {allCards.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {allCards.map((item) => (
                <StudioCharacterCard key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-[24px] border border-dashed border-white/10 bg-white/[0.03] p-6 text-sm leading-7 text-white/60">
              Start a chat first. Once a conversation exists, that character appears here automatically for Photo Studio.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
