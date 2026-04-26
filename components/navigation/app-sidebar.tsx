"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  BadgeInfo,
  Camera,
  Crown,
  FileText,
  Globe2,
  Home,
  LibraryBig,
  MessageCircle,
  ShieldAlert,
  Sparkles,
  UserRound,
} from "lucide-react";
import LovoraLogo from "@/components/brand/lovora-logo";

type NavItem = {
  href: string;
  label: string;
  icon: typeof Home;
};

const MAIN_ITEMS: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/chats", label: "Chats", icon: MessageCircle },
  { href: "/characters", label: "Professional", icon: Crown },
  { href: "/community", label: "Community", icon: Globe2 },
  { href: "/my-characters", label: "My Characters", icon: LibraryBig },
];

const CREATE_ITEMS: NavItem[] = [
  { href: "/create-character", label: "Create Character", icon: Sparkles },
  { href: "/photo-studio", label: "Photo Studio", icon: Camera },
];

const LIBRARY_ITEMS: NavItem[] = [
  { href: "/collection", label: "Collection", icon: LibraryBig },
];

const ACCOUNT_ITEMS: NavItem[] = [
  { href: "/my-profile", label: "My Profile", icon: UserRound },
];

const BILLING_ITEMS: NavItem[] = [
  { href: "/pricing", label: "Pricing", icon: Sparkles },
];

const LEGAL_ITEMS: NavItem[] = [
  { href: "/policies", label: "Policies", icon: ShieldAlert },
  { href: "/contact", label: "Contact", icon: FileText },
  { href: "/about", label: "About", icon: BadgeInfo },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarLink({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const active = isActive(pathname, item.href);
  const Icon = item.icon;

  return (
    <div className="relative">
      <Link
        href={item.href}
        title={item.label}
        aria-label={item.label}
        className={
          active
            ? "flex h-14 w-14 items-center justify-center rounded-2xl border border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-100 shadow-[0_0_30px_rgba(217,70,239,0.12)] transition"
            : "flex h-14 w-14 items-center justify-center rounded-2xl border border-white/8 bg-white/[0.03] text-white/72 transition hover:border-white/15 hover:bg-white/[0.06] hover:text-white"
        }
      >
        <Icon className="h-5 w-5" strokeWidth={1.9} />
        <span className="sr-only">{item.label}</span>
      </Link>
    </div>
  );
}

function SidebarSection({
  title,
  items,
}: {
  title: string;
  items: NavItem[];
}) {
  return (
    <div>
      <div className="mb-3 pl-1 text-left text-[10px] uppercase tracking-[0.24em] text-white/25">
        {title}
      </div>
      <div className="flex flex-col items-start gap-2">
        {items.map((item) => (
          <SidebarLink key={item.href + item.label} item={item} />
        ))}
      </div>
    </div>
  );
}

type ChatShortcutItem = {
  id: string;
  slug: string;
  name: string;
  avatarUrl: string | null;
  chatHref: string;
  kind: "built-in" | "custom";
  updatedAt: string;
};

function ChatShortcutRow({
  item,
  active,
}: {
  item: ChatShortcutItem;
  active: boolean;
}) {
  return (
    <div className="relative">
      <Link
        href={item.chatHref}
        className={
          active
            ? "flex h-14 w-14 items-center justify-center rounded-2xl border border-fuchsia-400/25 bg-fuchsia-400/10 text-fuchsia-100 transition"
            : "flex h-14 w-14 items-center justify-center rounded-2xl border border-white/8 bg-white/[0.03] text-white/72 transition hover:border-white/15 hover:bg-white/[0.06] hover:text-white"
        }
        title={item.name}
      >
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-black/30">
          {item.avatarUrl ? (
            <Image
              src={item.avatarUrl}
              alt={item.name}
              fill
              unoptimized
              sizes="44px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-white/82">
              {item.name.slice(0, 1)}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}

export default function AppSidebar() {
  const pathname = usePathname();
  const [chatItems, setChatItems] = useState<ChatShortcutItem[]>([]);
  const isChatPage =
    pathname.startsWith("/chat/") || pathname.startsWith("/chat/custom/");

  useEffect(() => {
    let cancelled = false;

    async function loadChatItems() {
      if (!isChatPage) {
        setChatItems([]);
        return;
      }

      try {
        const response = await fetch("/api/chats/sidebar", {
          credentials: "include",
        });
        const payload = (await response.json().catch(() => null)) as
          | {
              ok?: boolean;
              items?: Array<{
                id?: string;
                slug?: string;
                name?: string;
                avatarUrl?: string | null;
                chatHref?: string;
                kind?: "built-in" | "custom";
                updatedAt?: string;
              }>;
            }
          | null;

        if (!response.ok || !payload?.ok || !Array.isArray(payload.items)) {
          if (!cancelled) setChatItems([]);
          return;
        }

        if (cancelled) return;

        setChatItems(
          payload.items
            .map(
              (item): ChatShortcutItem => ({
              id: typeof item.id === "string" ? item.id : "",
              slug: typeof item.slug === "string" ? item.slug : "",
              name: typeof item.name === "string" ? item.name : "Character",
              avatarUrl: typeof item.avatarUrl === "string" ? item.avatarUrl : null,
              chatHref: typeof item.chatHref === "string" ? item.chatHref : "",
              kind: item.kind === "built-in" ? "built-in" : "custom",
              updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : "",
              }),
            )
            .filter((item) => item.id && item.chatHref),
        );
      } catch {
        if (!cancelled) setChatItems([]);
      }
    }

    void loadChatItems();

    return () => {
      cancelled = true;
    };
  }, [isChatPage]);

  return (
    <aside className="relative z-20 hidden w-[104px] shrink-0 border-r border-white/8 bg-[linear-gradient(180deg,rgba(7,11,24,0.96),rgba(8,13,28,0.88))] xl:flex xl:flex-col">
      <div className="border-b border-white/8 px-2 py-5">
        <div className="flex justify-center">
          <LovoraLogo className="justify-center gap-0" imageClassName="h-12 w-[84px]" />
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-y-auto overflow-x-visible px-3 py-5">
        <div className="space-y-8">
          {isChatPage ? (
            <div>
              <div className="mb-3 pl-1 text-left text-[10px] uppercase tracking-[0.24em] text-white/25">
                Chats
              </div>
              {chatItems.length > 0 ? (
                <div className="max-h-[340px] space-y-2 overflow-y-auto">
                  {chatItems.map((item) => (
                    <ChatShortcutRow
                      key={item.id}
                      item={item}
                      active={pathname === item.chatHref}
                    />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-2 py-4 text-center text-[11px] text-white/42">
                  Empty
                </div>
              )}
            </div>
          ) : null}

          <SidebarSection title="Main" items={MAIN_ITEMS} />
          <SidebarSection title="Create" items={CREATE_ITEMS} />
          <SidebarSection title="Library" items={LIBRARY_ITEMS} />
          <SidebarSection title="Account" items={ACCOUNT_ITEMS} />
        </div>
        <div className="space-y-8 pt-10">
          <SidebarSection title="Pricing" items={BILLING_ITEMS} />
          <SidebarSection title="Legal" items={LEGAL_ITEMS} />
        </div>
      </div>
    </aside>
  );
}
