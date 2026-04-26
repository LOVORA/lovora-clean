import { requireAuthPage } from "@/lib/server/require-auth-page";
import ChatsPageClient from "./chats-page-client";

export default async function ChatsPage() {
  await requireAuthPage("/chats");
  return <ChatsPageClient />;
}
