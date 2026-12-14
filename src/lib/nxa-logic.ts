import type { Conversation, InviteCode, Message, MessageStatus, User } from "./nxa-types";

export function normalizeUsername(u: string): string {
  return u.trim().toLowerCase().replace(/[^a-z0-9_.]/g, "");
}

/** An invite code can be used when it exists, is not revoked and has uses left. */
export function isInviteUsable(invites: InviteCode[], code: string): boolean {
  const c = invites.find((i) => i.code === code.trim().toUpperCase());
  return !!c && !c.revoked && c.uses < c.maxUses;
}

/** Outgoing message status: read when every other member read it, delivered when all received it. */
export function messageStatus(m: Message, conv: Conversation): MessageStatus {
  const others = conv.memberIds.filter((id) => id !== m.senderId);
  if (others.length > 0 && others.every((id) => m.readBy.includes(id))) return "read";
  if (others.length > 0 && others.every((id) => m.deliveredTo.includes(id))) return "delivered";
  return "sent";
}

export function unreadCount(messages: Message[], convId: string, me: string): number {
  return messages.filter((m) => m.conversationId === convId && m.senderId !== me && !m.readBy.includes(me)).length;
}

export function conversationTitle(conv: Conversation, users: User[], me: string): string {
  if (conv.type === "group") return conv.name ?? "Group";
  const other = users.find((u) => u.id === conv.memberIds.find((id) => id !== me));
  return other?.name ?? "Unknown";
}

export function otherMember(conv: Conversation, users: User[], me: string): User | undefined {
  if (conv.type !== "direct") return undefined;
  return users.find((u) => u.id === conv.memberIds.find((id) => id !== me));
}

export function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function formatListTime(ts: number, now = Date.now()): string {
  const d = new Date(ts);
  const n = new Date(now);
  if (d.toDateString() === n.toDateString()) return formatTime(ts);
  const y = new Date(now - 86400000);
  if (d.toDateString() === y.toDateString()) return "Yesterday";
  if (now - ts < 6 * 86400000) return d.toLocaleDateString([], { weekday: "long" });
  return d.toLocaleDateString([], { day: "2-digit", month: "2-digit", year: "2-digit" });
}

export function formatDay(ts: number, now = Date.now()): string {
  const d = new Date(ts);
  if (d.toDateString() === new Date(now).toDateString()) return "Today";
  if (d.toDateString() === new Date(now - 86400000).toDateString()) return "Yesterday";
  return d.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" });
}

export function lastSeenLabel(u: User, now = Date.now()): string {
  if (u.online) return "online";
  return `last seen ${formatListTime(u.lastSeen, now).toLowerCase()}${
    new Date(u.lastSeen).toDateString() === new Date(now).toDateString() ? "" : ` at ${formatTime(u.lastSeen)}`
  }`;
}
