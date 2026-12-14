import { useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronRight, LogOut, Moon, Phone, PhoneIncoming, PhoneMissed, Plus, Shield, Sun, Video } from "lucide-react";
import { toast } from "sonner";
import { useNxa } from "@/lib/nxa-store";
import { formatListTime } from "@/lib/nxa-logic";
import { Avatar } from "./Avatar";
import { LargeTitle } from "./LargeTitle";
import { readImage } from "./image";

export function UpdatesScreen() {
  const { state, me } = useNxa();
  const others = state.users.filter((u) => u.id !== me?.id);
  return (
    <div className="flex-1">
      <LargeTitle title="Updates" />
      <section className="px-4">
        <h2 className="mb-2 text-lg font-semibold">Status</h2>
        <div className="flex items-center gap-3 rounded-2xl bg-card p-3">
          <div className="relative"><Avatar name={me?.name ?? ""} src={me?.avatar} size={52} /><span className="absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-card bg-primary p-0.5 text-primary-foreground"><Plus className="h-3 w-3" /></span></div>
          <div className="min-w-0"><p className="font-semibold">My status</p><p className="truncate text-sm text-muted-foreground">{me?.about}</p></div>
        </div>
        <h3 className="mb-2 mt-6 text-xs font-medium uppercase tracking-wide text-muted-foreground">Recent updates</h3>
        <ul className="overflow-hidden rounded-2xl bg-card">
          {others.map((u) => (
            <li key={u.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-b border-border p-3 last:border-0">
              <div className="rounded-full p-[2px] ring-2 ring-primary"><Avatar name={u.name} src={u.avatar} size={46} /></div>
              <div className="min-w-0"><p className="truncate font-medium">{u.name}</p><p className="truncate text-sm text-muted-foreground">{u.about}</p></div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function CommunitiesScreen() {
  const { state, me } = useNxa();
  const groups = state.conversations.filter((c) => c.type === "group" && c.memberIds.includes(me?.id ?? ""));
  return (
    <div className="flex-1">
      <LargeTitle title="Communities" />
      <div className="px-4">
        <div className="rounded-3xl bg-card p-6 text-center">
          <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-3xl bg-brand text-primary-foreground"><Plus className="h-7 w-7" /></div>
          <p className="font-semibold">Stay connected with a community</p>
          <p className="mt-1 text-sm text-muted-foreground">Bring your groups together around a shared topic.</p>
        </div>
        <h3 className="mb-2 mt-6 text-xs font-medium uppercase tracking-wide text-muted-foreground">Your groups</h3>
        <ul className="overflow-hidden rounded-2xl bg-card">
          {groups.map((g) => (
            <li key={g.id}>
              <Link to="/chat/$id" params={{ id: g.id }} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border p-3 last:border-0 active:bg-muted">
                <Avatar name={g.name ?? "Group"} group size={44} />
                <div className="min-w-0"><p className="truncate font-medium">{g.name}</p><p className="truncate text-sm text-muted-foreground">{g.memberIds.length} members</p></div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function CallsScreen() {
  const { state, me } = useNxa();
  const others = state.users.filter((u) => u.id !== me?.id);
  const ring = () => toast("Voice and video calls arrive with the real-time integration.");
  return (
    <div className="flex-1">
      <LargeTitle title="Calls" />
      <div className="px-4">
        <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Recent</h3>
        <ul className="overflow-hidden rounded-2xl bg-card">
          {others.map((u, i) => (
            <li key={u.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border p-3 last:border-0">
              <Avatar name={u.name} src={u.avatar} size={42} />
              <div className="min-w-0">
                <p className={`truncate font-medium ${i % 3 === 1 ? "text-destructive" : ""}`}>{u.name}</p>
                <p className="flex items-center gap-1 text-sm text-muted-foreground">{i % 3 === 1 ? <PhoneMissed className="h-3.5 w-3.5" /> : <PhoneIncoming className="h-3.5 w-3.5" />}{formatListTime(u.lastSeen)}</p>
              </div>
              <div className="flex gap-3 text-primary">
                <button aria-label={`Call ${u.name}`} onClick={ring}><Phone className="h-5 w-5" /></button>
                <button aria-label={`Video call ${u.name}`} onClick={ring}><Video className="h-5 w-5" /></button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SettingsScreen() {
  const { me, state, setTheme, logout, updateProfile, resetDemo } = useNxa();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(me?.name ?? "");
  const [about, setAbout] = useState(me?.about ?? "");
  if (!me) return null;
  const row = "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-4 py-3 text-left last:border-0";
  return (
    <div className="flex-1 pb-6">
      <LargeTitle title="Settings" />
      <div className="space-y-6 px-4">
        <div className="flex flex-col items-center gap-3 rounded-3xl bg-card p-5">
          <button onClick={() => fileRef.current?.click()} aria-label="Change profile photo"><Avatar name={me.name} src={me.avatar} size={88} /></button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
            const f = e.target.files?.[0]; if (!f) return;
            try { updateProfile({ avatar: await readImage(f, 400) }); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not load image"); }
          }} />
          <input aria-label="Display name" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name.trim() && updateProfile({ name: name.trim() })} className="w-full bg-transparent text-center text-xl font-semibold outline-hidden" />
          <input aria-label="About" value={about} onChange={(e) => setAbout(e.target.value)} onBlur={() => updateProfile({ about })} className="w-full bg-transparent text-center text-sm text-muted-foreground outline-hidden" />
          <p className="text-xs text-muted-foreground">@{me.username}</p>
        </div>
        <div className="overflow-hidden rounded-2xl bg-card">
          <button className={row} onClick={() => setTheme(state.theme === "dark" ? "light" : "dark")}>
            <span className="rounded-lg bg-primary p-1.5 text-primary-foreground">{state.theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}</span>
            <span>Appearance</span><span className="text-sm text-muted-foreground">{state.theme === "dark" ? "Dark" : "Light"}</span>
          </button>
          {me.isAdmin && (
            <Link to="/admin" className={row}>
              <span className="rounded-lg bg-accent p-1.5 text-accent-foreground"><Shield className="h-4 w-4" /></span><span>Admin dashboard</span><ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>
          )}
        </div>
        <div className="overflow-hidden rounded-2xl bg-card">
          <button className={row} onClick={() => { logout(); void navigate({ to: "/", search: { tab: "chats" } }); }}>
            <span className="rounded-lg bg-destructive p-1.5 text-white"><LogOut className="h-4 w-4" /></span><span className="text-destructive">Sign out</span><span />
          </button>
        </div>
        <button onClick={resetDemo} className="mx-auto block text-xs text-muted-foreground underline">Reset demo data</button>
      </div>
    </div>
  );
}
