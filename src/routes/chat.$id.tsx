import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, CheckCheck, ChevronLeft, ImagePlus, Phone, SendHorizontal, Video } from "lucide-react";
import { toast } from "sonner";
import { useNxa } from "@/lib/nxa-store";
import { conversationTitle, formatDay, formatTime, lastSeenLabel, messageStatus, otherMember } from "@/lib/nxa-logic";
import { AppFrame } from "@/components/nxa/AppFrame";
import { Avatar } from "@/components/nxa/Avatar";
import { readImage } from "@/components/nxa/image";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/chat/$id")({
  head: () => ({
    meta: [
      { title: "Chat · NXA" },
      { name: "description", content: "A private conversation on NXA." },
      { property: "og:title", content: "Chat · NXA" },
      { property: "og:description", content: "A private conversation on NXA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <AppFrame><ChatView /></AppFrame>,
});

function ChatView() {
  const { id } = Route.useParams();
  const { state, me, sendMessage, markRead } = useNxa();
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const meId = me?.id ?? "";
  const conv = state.conversations.find((c) => c.id === id && c.memberIds.includes(meId));
  const messages = state.messages.filter((m) => m.conversationId === id);

  useEffect(() => { markRead(id); endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages.length, id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!conv) return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <p className="font-semibold">Conversation not found</p>
      <Link to="/" search={{ tab: "chats" }} className="text-primary">Back to chats</Link>
    </div>
  );

  const title = conversationTitle(conv, state.users, meId);
  const other = otherMember(conv, state.users, meId);
  const subtitle = other ? lastSeenLabel(other) : conv.memberIds.map((m) => (m === meId ? "You" : state.users.find((u) => u.id === m)?.name.split(" ")[0])).filter(Boolean).join(", ");
  const submit = (e: FormEvent) => { e.preventDefault(); sendMessage(id, { text }); setText(""); };
  const ring = () => toast("Voice and video calls arrive with the real-time integration.");

  return (
    <div className="flex h-dvh flex-col">
      <header className="glass z-10 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-border px-2 pb-2 pt-[max(env(safe-area-inset-top),0.5rem)]">
        <Link to="/" search={{ tab: "chats" }} aria-label="Back" className="flex items-center text-primary"><ChevronLeft className="h-7 w-7" /></Link>
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar name={title} src={other?.avatar ?? conv.avatar} group={conv.type === "group"} size={38} />
          <div className="min-w-0"><p className="truncate font-semibold leading-tight">{title}</p><p className="truncate text-xs text-muted-foreground">{subtitle}</p></div>
        </div>
        <div className="flex gap-4 px-2 text-primary">
          <button onClick={ring} aria-label="Video call"><Video className="h-5 w-5" /></button>
          <button onClick={ring} aria-label="Voice call"><Phone className="h-5 w-5" /></button>
        </div>
      </header>

      <div className="chat-wallpaper flex-1 overflow-y-auto px-3 py-3">
        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const mine = m.senderId === meId;
          const newDay = !prev || new Date(prev.createdAt).toDateString() !== new Date(m.createdAt).toDateString();
          const firstOfRun = !prev || prev.senderId !== m.senderId || newDay;
          const status = mine ? messageStatus(m, conv) : null;
          const sender = state.users.find((u) => u.id === m.senderId);
          return (
            <div key={m.id}>
              {newDay && <div className="my-3 flex justify-center"><span className="rounded-lg bg-card/90 px-3 py-1 text-xs font-medium text-muted-foreground shadow-xs">{formatDay(m.createdAt)}</span></div>}
              <div className={cn("flex animate-in fade-in slide-in-from-bottom-1 duration-300", mine ? "justify-end" : "justify-start", firstOfRun ? "mt-2" : "mt-0.5")}>
                <div className={cn("max-w-[80%] rounded-[18px] px-3 py-1.5 shadow-xs", mine ? "bg-bubble-out text-bubble-out-foreground" : "bg-bubble-in text-bubble-in-foreground", firstOfRun && (mine ? "rounded-tr-md" : "rounded-tl-md"), m.image && "p-1")}>
                  {conv.type === "group" && !mine && firstOfRun && <p className={cn("text-xs font-semibold text-primary", m.image && "px-2 pt-1")}>{sender?.name ?? "Former member"}</p>}
                  {m.image && <img src={m.image} alt="Shared photo" className="max-h-80 w-full rounded-[14px] object-cover" />}
                  <p className={cn("whitespace-pre-wrap break-words text-[15.5px] leading-snug", m.image && "px-2")}>
                    {m.text}
                    <span className="float-right ml-2 mt-1.5 inline-flex items-center gap-0.5 text-[11px] opacity-70">
                      {formatTime(m.createdAt)}
                      {status === "read" && <CheckCheck aria-label="Read" className="h-3.5 w-3.5 text-read opacity-100" />}
                      {status === "delivered" && <CheckCheck aria-label="Delivered" className="h-3.5 w-3.5" />}
                      {status === "sent" && <Check aria-label="Sent" className="h-3.5 w-3.5" />}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="glass grid grid-cols-[auto_minmax(0,1fr)_auto] items-end gap-2 border-t border-border px-2 pt-2 pb-[max(env(safe-area-inset-bottom),0.5rem)]">
        <button type="button" onClick={() => fileRef.current?.click()} aria-label="Send photo" className="p-2 text-primary"><ImagePlus className="h-6 w-6" /></button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
          const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
          try { sendMessage(id, { image: await readImage(f), text }); setText(""); } catch (err) { toast.error(err instanceof Error ? err.message : "Could not send image"); }
        }} />
        <input aria-label="Message" value={text} onChange={(e) => setText(e.target.value)} placeholder="Message" className="min-w-0 rounded-full border border-border bg-card px-4 py-2 text-[15px] outline-hidden" />
        <button type="submit" disabled={!text.trim()} aria-label="Send" className="rounded-full bg-primary p-2 text-primary-foreground transition active:scale-90 disabled:opacity-40"><SendHorizontal className="h-5 w-5" /></button>
      </form>
    </div>
  );
}
