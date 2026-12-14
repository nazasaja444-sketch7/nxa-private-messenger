import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronLeft, Copy, KeyRound, MessageCircle, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { useNxa } from "@/lib/nxa-store";
import { AppFrame } from "@/components/nxa/AppFrame";
import { Avatar } from "@/components/nxa/Avatar";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin · NXA" },
      { name: "description", content: "Owner dashboard for NXA: members and invitation codes." },
      { property: "og:title", content: "Admin · NXA" },
      { property: "og:description", content: "Owner dashboard for NXA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <AppFrame><Admin /></AppFrame>,
});

function Admin() {
  const { state, me, createInvite, revokeInvite, removeUser } = useNxa();
  const [uses, setUses] = useState(1);
  if (!me?.isAdmin) return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="font-semibold">Owner access only</p>
      <Link to="/" search={{ tab: "chats" }} className="text-primary">Back to chats</Link>
    </div>
  );
  const stats = [
    { label: "Members", value: state.users.length, Icon: Users },
    { label: "Messages", value: state.messages.length, Icon: MessageCircle },
    { label: "Active codes", value: state.invites.filter((i) => !i.revoked && i.uses < i.maxUses).length, Icon: KeyRound },
  ];
  const copy = (c: string) => { void navigator.clipboard?.writeText(c); toast.success(`Copied ${c}`); };
  return (
    <div className="flex-1 pb-8">
      <header className="glass sticky top-0 z-10 px-4 pb-2 pt-3">
        <Link to="/" search={{ tab: "settings" }} className="flex items-center text-primary"><ChevronLeft className="h-6 w-6" />Settings</Link>
        <h1 className="text-[32px] font-bold tracking-tight">Admin</h1>
      </header>
      <div className="space-y-6 px-4">
        <div className="grid grid-cols-3 gap-2">
          {stats.map(({ label, value, Icon }) => (
            <div key={label} className="rounded-2xl bg-card p-3"><Icon className="h-4 w-4 text-primary" /><p className="mt-2 text-2xl font-bold">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div>
          ))}
        </div>
        <section>
          <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Invitation codes</h2>
          <div className="mb-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-2xl bg-card p-3">
            <label className="flex items-center gap-2 text-sm">Uses
              <input aria-label="Uses per code" type="number" min={1} max={100} value={uses} onChange={(e) => setUses(Math.max(1, Math.min(100, Number(e.target.value) || 1)))} className="w-16 rounded-lg bg-muted px-2 py-1 outline-hidden" />
            </label>
            <button onClick={() => copy(createInvite(uses))} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Generate code</button>
          </div>
          <ul className="overflow-hidden rounded-2xl bg-card">
            {state.invites.map((i) => {
              const active = !i.revoked && i.uses < i.maxUses;
              return (
                <li key={i.code} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-border p-3 last:border-0">
                  <div className="min-w-0"><p className={`truncate font-mono font-semibold ${active ? "" : "text-muted-foreground line-through"}`}>{i.code}</p><p className="text-xs text-muted-foreground">{i.uses}/{i.maxUses} used{i.revoked ? " · revoked" : ""}</p></div>
                  <div className="flex gap-3">
                    <button aria-label={`Copy ${i.code}`} onClick={() => copy(i.code)} className="text-primary"><Copy className="h-4 w-4" /></button>
                    {active && <button onClick={() => revokeInvite(i.code)} className="text-sm text-destructive">Revoke</button>}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Members</h2>
          <ul className="overflow-hidden rounded-2xl bg-card">
            {state.users.map((u) => (
              <li key={u.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border p-3 last:border-0">
                <Avatar name={u.name} src={u.avatar} online={u.online} size={40} />
                <div className="min-w-0"><p className="truncate font-medium">{u.name}{u.isAdmin && <span className="ml-2 rounded bg-primary/15 px-1.5 text-[10px] font-semibold text-primary">OWNER</span>}</p><p className="truncate text-xs text-muted-foreground">@{u.username}</p></div>
                {!u.isAdmin && <button aria-label={`Remove ${u.name}`} onClick={() => { removeUser(u.id); toast(`${u.name} removed`); }} className="text-destructive"><Trash2 className="h-4 w-4" /></button>}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
