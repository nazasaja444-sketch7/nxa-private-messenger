import { createFileRoute } from "@tanstack/react-router";
import { useNxa } from "@/lib/nxa-store";
import { unreadCount } from "@/lib/nxa-logic";
import { AppFrame } from "@/components/nxa/AppFrame";
import { BottomNav, type Tab } from "@/components/nxa/BottomNav";
import { ChatsScreen } from "@/components/nxa/ChatsScreen";
import { CallsScreen, CommunitiesScreen, SettingsScreen, UpdatesScreen } from "@/components/nxa/OtherScreens";

const TABS: Tab[] = ["chats", "updates", "communities", "calls", "settings"];

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } => {
    const t = search["tab"];
    return typeof t === "string" && (TABS as string[]).includes(t) ? { tab: t as Tab } : {};
  },
  head: () => ({
    meta: [
      { title: "NXA — Private messaging" },
      { name: "description", content: "NXA is an invitation-only private messenger for one-to-one and group chats." },
      { property: "og:title", content: "NXA — Private messaging" },
      { property: "og:description", content: "Invitation-only private messaging for one-to-one and group chats." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <AppFrame><Home /></AppFrame>;
}

function Home() {
  const { tab = "chats" } = Route.useSearch();
  const { state, me } = useNxa();
  const meId = me?.id ?? "";
  const unread = state.conversations.filter((c) => c.memberIds.includes(meId) && unreadCount(state.messages, c.id, meId) > 0).length;
  return (
    <>
      <main key={tab} className="flex flex-1 flex-col animate-in fade-in duration-200">
        {tab === "chats" && <ChatsScreen />}
        {tab === "updates" && <UpdatesScreen />}
        {tab === "communities" && <CommunitiesScreen />}
        {tab === "calls" && <CallsScreen />}
        {tab === "settings" && <SettingsScreen />}
      </main>
      <BottomNav active={tab} unread={unread} />
    </>
  );
}
