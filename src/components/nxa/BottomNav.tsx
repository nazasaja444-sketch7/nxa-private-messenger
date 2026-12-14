import { Link } from "@tanstack/react-router";
import { CircleDashed, MessageCircle, Phone, Settings, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tab = "chats" | "updates" | "communities" | "calls" | "settings";
const ITEMS: { tab: Tab; label: string; Icon: typeof Phone }[] = [
  { tab: "updates", label: "Updates", Icon: CircleDashed },
  { tab: "calls", label: "Calls", Icon: Phone },
  { tab: "communities", label: "Communities", Icon: Users },
  { tab: "chats", label: "Chats", Icon: MessageCircle },
  { tab: "settings", label: "Settings", Icon: Settings },
];

export function BottomNav({ active, unread }: { active: Tab; unread: number }) {
  return (
    <nav className="glass sticky bottom-0 z-20 border-t border-border pb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-5">
        {ITEMS.map(({ tab, label, Icon }) => (
          <li key={tab}>
            <Link to="/" search={{ tab }} className={cn("relative flex flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors", active === tab ? "text-primary" : "text-muted-foreground")}>
              <Icon className="h-6 w-6" strokeWidth={active === tab ? 2.4 : 1.8} />
              {label}
              {tab === "chats" && unread > 0 && (
                <span className="absolute right-[22%] top-1 min-w-[18px] rounded-full bg-primary px-1 text-center text-[10px] leading-[18px] text-primary-foreground">{unread}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
