import { NextResponse } from "next/server";
import { listStudioSessions, trackStudioSession } from "@/lib/photo-studio-storage";
import { createClient } from "@/lib/supabase/server";

function clean(value?: string | null) {
  return (value ?? "").trim();
}

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json({ ok: false, error: "Authentication required." }, { status: 401 });
    }

    const url = new URL(request.url);
    const source =
      url.searchParams.get("source") === "professional"
        ? "professional"
        : url.searchParams.get("source") === "community"
          ? "community"
          : "custom";
    const sessions = await listStudioSessions({
      client: supabase as never,
      userId: user.id,
      source,
      builtInCharacterSlug: clean(url.searchParams.get("builtInCharacterSlug")),
      customCharacterId: clean(url.searchParams.get("customCharacterId")),
    });

    return NextResponse.json({ ok: true, sessions });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Could not load studio sessions." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) {
      return NextResponse.json({ ok: false, error: "Authentication required." }, { status: 401 });
    }

    const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    if (!raw) {
      return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
    }
    const source =
      raw.source === "professional" || raw.source === "community" || raw.source === "custom"
        ? raw.source
        : null;
    if (!source) {
      return NextResponse.json({ ok: false, error: "Invalid source." }, { status: 400 });
    }
    const formState =
      raw.formState && typeof raw.formState === "object"
        ? raw.formState
        : null;
    if (!formState) {
      return NextResponse.json({ ok: false, error: "Form state is required." }, { status: 400 });
    }

    await trackStudioSession({
      client: supabase as never,
      userId: user.id,
      source,
      builtInCharacterSlug:
        source === "professional" && typeof raw.builtInCharacterSlug === "string"
          ? clean(raw.builtInCharacterSlug)
          : undefined,
      customCharacterId:
        source !== "professional" && typeof raw.customCharacterId === "string"
          ? clean(raw.customCharacterId)
          : undefined,
      formState: formState as never,
      selectionSummary: Array.isArray(raw.selectionSummary)
        ? raw.selectionSummary.filter((item): item is string => typeof item === "string")
        : [],
      lastPreviewImageUrl:
        typeof raw.lastPreviewImageUrl === "string"
          ? clean(raw.lastPreviewImageUrl)
          : null,
      lastSavedImageId:
        typeof raw.lastSavedImageId === "string" ? clean(raw.lastSavedImageId) : null,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Could not track studio session." },
      { status: 500 },
    );
  }
}
