import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Conversation, InviteCode, Message, NxaState, User } from "./nxa-types";
import { createSeed } from "./nxa-seed";
import { isInviteUsable, normalizeUsername } from "./nxa-logic";

// Local data layer. Every action here maps 1:1 to a Supabase call described in
// docs/SUPABASE_INTEGRATION.md, so swapping it keeps the UI unchanged.
const KEY = "nxa-state-v1";
const uid = () => crypto.randomUUID();

const REPLIES = ["Sounds good 👍", "Haha, love it", "Give me a minute", "Sure!", "Let's talk later 🙂", "Got it, thanks!"];

type Actions = {
  login: (username: string) => string | null;
  register: (input: { name: string; username: string; code: string }) => string | null;
  logout: () => void;
  sendMessage: (conversationId: string, content: { text?: string; image?: string }) => void;
  markRead: (conversationId: string) => void;
  startDirect: (userId: string) => string;
  createGroup: (name: string, memberIds: string[]) => string;
  updateProfile: (patch: Partial<Pick<User, "name" | "about" | "avatar">>) => void;
  setTheme: (t: "dark" | "light") => void;
  createInvite: (maxUses: number) => string;
  revokeInvite: (code: string) => void;
  removeUser: (userId: string) => void;
  resetDemo: () => void;
};

type Ctx = { state: NxaState; hydrated: boolean; me: User | null } & Actions;
const StoreContext = createContext<Ctx | null>(null);

export function NxaProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<NxaState>(() => createSeed(0));
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const raw = localStorage.getItem(KEY);
    let next: NxaState | null = null;
    if (raw) {
      try { next = JSON.parse(raw) as NxaState; } catch { next = null; }
    }
    setState(next ?? createSeed(Date.now()));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", state.theme === "dark");
  }, [state.theme]);

  const me = useMemo(() => state.users.find((u) => u.id === state.currentUserId) ?? null, [state]);

  const patchMessage = useCallback((id: string, fn: (m: Message) => Message) => {
    setState((s) => ({ ...s, messages: s.messages.map((m) => (m.id === id ? fn(m) : m)) }));
  }, []);

  const login: Actions["login"] = (username) => {
    const u = stateRef.current.users.find((x) => x.username === normalizeUsername(username));
    if (!u) return "No account with that username.";
    setState((s) => ({ ...s, currentUserId: u.id }));
    return null;
  };

  const register: Actions["register"] = ({ name, username, code }) => {
    const s = stateRef.current;
    const un = normalizeUsername(username);
    if (name.trim().length < 2) return "Please enter your name.";
    if (un.length < 3) return "Username needs at least 3 characters.";
    if (s.users.some((u) => u.username === un)) return "That username is taken.";
    if (!isInviteUsable(s.invites, code)) return "This invitation code is invalid or used up.";
    const id = uid();
    const now = Date.now();
    const user: User = { id, username: un, name: name.trim(), about: "Hey there! I am using NXA.", online: true, lastSeen: now, isAdmin: false, createdAt: now };
    setState((p) => ({
      ...p,
      users: [...p.users, user],
      invites: p.invites.map((i) => (i.code === code.trim().toUpperCase() ? { ...i, uses: i.uses + 1 } : i)),
      currentUserId: id,
    }));
    return null;
  };

  const sendMessage: Actions["sendMessage"] = (conversationId, content) => {
    const s = stateRef.current;
    const meId = s.currentUserId;
    const conv = s.conversations.find((c) => c.id === conversationId);
    if (!meId || !conv || (!content.text?.trim() && !content.image)) return;
    const msg: Message = {
      id: uid(), conversationId, senderId: meId, createdAt: Date.now(), deliveredTo: [], readBy: [],
      ...(content.text?.trim() ? { text: content.text.trim() } : {}),
      ...(content.image ? { image: content.image } : {}),
    };
    setState((p) => ({ ...p, messages: [...p.messages, msg] }));
    const others = conv.memberIds.filter((x) => x !== meId);
    // Simulated delivery and read receipts; real ones come from Supabase realtime.
    setTimeout(() => patchMessage(msg.id, (m) => ({ ...m, deliveredTo: others })), 700);
    const onlineOthers = others.filter((id) => s.users.find((u) => u.id === id)?.online);
    if (onlineOthers.length === 0) return;
    setTimeout(() => patchMessage(msg.id, (m) => ({ ...m, readBy: conv.type === "direct" ? others : onlineOthers })), 1800);
    const replier = onlineOthers[0];
    if (conv.type === "direct" && replier) {
      setTimeout(() => {
        const reply: Message = {
          id: uid(), conversationId, senderId: replier, createdAt: Date.now(),
          text: REPLIES[Math.floor(Math.random() * REPLIES.length)] ?? "👍", deliveredTo: [meId], readBy: [],
        };
        setState((p) => ({ ...p, messages: [...p.messages, reply] }));
      }, 3200);
    }
  };

  const markRead: Actions["markRead"] = (conversationId) => {
    const meId = stateRef.current.currentUserId;
    if (!meId) return;
    setState((p) => {
      let changed = false;
      const messages = p.messages.map((m) => {
        if (m.conversationId === conversationId && m.senderId !== meId && !m.readBy.includes(meId)) {
          changed = true;
          return { ...m, readBy: [...m.readBy, meId], deliveredTo: m.deliveredTo.includes(meId) ? m.deliveredTo : [...m.deliveredTo, meId] };
        }
        return m;
      });
      return changed ? { ...p, messages } : p;
    });
  };

  const startDirect: Actions["startDirect"] = (userId) => {
    const s = stateRef.current;
    const meId = s.currentUserId ?? "";
    const existing = s.conversations.find((c) => c.type === "direct" && c.memberIds.includes(userId) && c.memberIds.includes(meId));
    if (existing) return existing.id;
    const conv: Conversation = { id: uid(), type: "direct", memberIds: [meId, userId], createdBy: meId, createdAt: Date.now() };
    setState((p) => ({ ...p, conversations: [...p.conversations, conv] }));
    return conv.id;
  };

  const createGroup: Actions["createGroup"] = (name, memberIds) => {
    const meId = stateRef.current.currentUserId ?? "";
    const conv: Conversation = { id: uid(), type: "group", name: name.trim(), memberIds: [meId, ...memberIds], createdBy: meId, createdAt: Date.now() };
    setState((p) => ({ ...p, conversations: [...p.conversations, conv] }));
    return conv.id;
  };

  const updateProfile: Actions["updateProfile"] = (patch) =>
    setState((p) => ({ ...p, users: p.users.map((u) => (u.id === p.currentUserId ? { ...u, ...patch } : u)) }));

  const createInvite: Actions["createInvite"] = (maxUses) => {
    const code = `NXA-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const inv: InviteCode = { code, createdBy: stateRef.current.currentUserId ?? "", createdAt: Date.now(), maxUses, uses: 0, revoked: false };
    setState((p) => ({ ...p, invites: [inv, ...p.invites] }));
    return code;
  };

  const value: Ctx = {
    state, hydrated, me, login, register, sendMessage, markRead, startDirect, createGroup, updateProfile, createInvite,
    logout: () => setState((p) => ({ ...p, currentUserId: null })),
    setTheme: (t) => setState((p) => ({ ...p, theme: t })),
    revokeInvite: (code) => setState((p) => ({ ...p, invites: p.invites.map((i) => (i.code === code ? { ...i, revoked: true } : i)) })),
    removeUser: (userId) =>
      setState((p) => ({
        ...p,
        users: p.users.filter((u) => u.id !== userId),
        conversations: p.conversations
          .map((c) => ({ ...c, memberIds: c.memberIds.filter((m) => m !== userId) }))
          .filter((c) => (c.type === "direct" ? c.memberIds.length === 2 : c.memberIds.length > 0)),
      })),
    resetDemo: () => { localStorage.removeItem(KEY); setState(createSeed(Date.now())); },
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useNxa(): Ctx {
  const c = useContext(StoreContext);
  if (!c) throw new Error("useNxa must be used inside NxaProvider");
  return c;
}
