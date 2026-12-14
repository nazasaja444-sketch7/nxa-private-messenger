import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Camera, CheckCheck, Check, ImageIcon, Search, SquarePen, Users } from "lucide-react";
import { useNxa } from "@/lib/nxa-store";
import { conversationTitle, formatListTime, messageStatus, otherMember, unreadCount } from "@/lib/nxa-logic";
import { Avatar } from "./Avatar";
import { LargeTitle } from "./LargeTitle";
import { Sheet } from "./Sheet";
import { cn } from "@/lib/utils";

export function ChatsScreen() {
  const { state, me, startDirect, createGroup } = useNxa();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "groups">("all");
  const [newOpen, setNewOpen] = useState(false);
  const [groupMode, setGroupMode] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const meId = me?.id ?? "";

  const rows = useMemo(() => {
    return state.conversations
      .filter((c) => c.memberIds.includes(meId))
      .map((c) => {
        const msgs = state.messages.filter((m) => m.conversationId === c.id);
        const last = msgs[msgs.length - 1];
        const title = conversationTitle(c, state.users, meId);
        return { c, last, title, other: otherMember(c, state.users, meId), unread: unreadCount(state.messages, c.id, meId), ts: last?.createdAt ?? c.createdAt, matchText: msgs.some((m) => m.text?.toLowerCase().includes(q.toLowerCase())) };
      })
      .filter((r) => !q || r.title.toLowerCase().includes(q.toLowerCase()) || r.matchText)
      .filter((r) => filter === "all" || (filter === "unread" ? r.unread > 0 : r.c.type === "group"))
      .sort((a, b) => b.ts - a.ts);
  }, [state, meId, q, filter]);

  const contacts = state.users.filter((u) => u.id !== meId);
  const open = (id: string) => { setNewOpen(false); setGroupMode(false); setPicked([]); setGroupName(""); void navigate({ to: "/chat/$id", params: { id } }); };

  return (
    <div className="flex-1">
      <LargeTitle title="Chats" left={<button className="rounded-full bg-muted p-1.5" aria-label="Camera"><Camera className="h-4 w-4" /></button>}
        right={<button onClick={() => setNewOpen(true)} aria-label="New chat" className="rounded-full bg-primary p-1.5 text-primary-foreground"><SquarePen className="h-4 w-4" /></button>} />
      <div className="px-4 pb-2">
        <label className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input aria-label="Search conversations" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full bg-transparent text-[15px] outline-hidden placeholder:text-muted-foreground" />
        </label>
        <div className="mt-3 flex gap-2">
          {(["all", "unread", "groups"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn("rounded-full px-3.5 py-1.5 text-sm font-medium capitalize transition", filter === f ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground")}>{f}</button>
          ))}
        </div>
      </div>
      <ul>
        {rows.length === 0 && <li className="px-6 py-16 text-center text-sm text-muted-foreground">No conversations found.</li>}
        {rows.map(({ c, last, title, other, unread, ts }) => {
          const mine = last?.senderId === meId;
          const status = last && mine ? messageStatus(last, c) : null;
          const sender = c.type === "group" && last && !mine ? `${state.users.find((u) => u.id === last.senderId)?.name.split(" ")[0] ?? ""}: ` : "";
          return (
            <li key={c.id}>
              <Link to="/chat/$id" params={{ id: c.id }} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 px-4 py-2.5 transition active:bg-muted">
                <Avatar name={title} src={c.type === "group" ? c.avatar : other?.avatar} online={other?.online} group={c.type === "group"} size={54} />
                <div className="min-w-0 border-b border-border pb-2.5">
                  <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-2">
                    <span className="truncate text-[16px] font-semibold">{title}</span>
                    <span className={cn("text-xs", unread ? "font-semibold text-primary" : "text-muted-foreground")}>{formatListTime(ts)}</span>
                  </div>
                  <div className="mt-0.5 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
                    <span className="flex min-w-0 items-center gap-1 text-[14px] text-muted-foreground">
                      {status === "read" && <CheckCheck className="h-4 w-4 shrink-0 text-read" />}
                      {status === "delivered" && <CheckCheck className="h-4 w-4 shrink-0" />}
                      {status === "sent" && <Check className="h-4 w-4 shrink-0" />}
                      {last?.image && <ImageIcon className="h-4 w-4 shrink-0" />}
                      <span className="truncate">{sender}{last ? last.text ?? "Photo" : "Tap to start chatting"}</span>
                    </span>
                    {unread > 0 && <span className="min-w-5 rounded-full bg-primary px-1.5 text-center text-xs font-semibold leading-5 text-primary-foreground">{unread}</span>}
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      <Sheet open={newOpen} onClose={() => { setNewOpen(false); setGroupMode(false); setPicked([]); }} title={groupMode ? "New group" : "New chat"}
        action={groupMode ? <button disabled={!groupName.trim() || picked.length < 1} onClick={() => open(createGroup(groupName, picked))} className="text-sm font-semibold text-primary disabled:opacity-40">Create</button> : undefined}>
        {groupMode ? (
          <div className="p-4">
            <input aria-label="Group name" value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="Group name" className="w-full rounded-xl bg-muted px-4 py-3 outline-hidden" />
            <p className="mt-4 px-1 text-xs uppercase tracking-wide text-muted-foreground">Add members · {picked.length} selected</p>
          </div>
        ) : (
          <button onClick={() => setGroupMode(true)} className="flex w-full items-center gap-3 px-4 py-3 text-primary">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-muted"><Users className="h-5 w-5" /></span><span className="font-medium">New group</span>
          </button>
        )}
        <ul className="pb-6">
          {contacts.map((u) => (
            <li key={u.id}>
              <button onClick={() => groupMode ? setPicked((p) => p.includes(u.id) ? p.filter((x) => x !== u.id) : [...p, u.id]) : open(startDirect(u.id))}
                className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2 text-left active:bg-muted">
                <Avatar name={u.name} src={u.avatar} online={u.online} size={40} />
                <span className="min-w-0"><span className="block truncate font-medium">{u.name}</span><span className="block truncate text-xs text-muted-foreground">{u.about}</span></span>
                {groupMode && <span className={cn("h-5 w-5 rounded-full border-2", picked.includes(u.id) ? "border-primary bg-primary" : "border-muted-foreground")} />}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </div>
  );
}
