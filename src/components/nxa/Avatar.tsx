import { Users } from "lucide-react";
import { cn } from "@/lib/utils";

const HUES = ["av-1", "av-2", "av-3", "av-4", "av-5"];

export function Avatar({ name, src, size = 48, online, group, className }: {
  name: string; src?: string | undefined; size?: number; online?: boolean | undefined; group?: boolean; className?: string;
}) {
  const initials = name.split(" ").map((p) => p[0] ?? "").join("").slice(0, 2).toUpperCase();
  const hue = HUES[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % HUES.length] ?? "av-1";
  return (
    <div className={cn("relative shrink-0", className)} style={{ width: size, height: size }}>
      {src ? (
        <img src={src} alt={name} className="h-full w-full rounded-full object-cover" />
      ) : (
        <div className={cn("flex h-full w-full items-center justify-center rounded-full font-semibold text-white", hue)} style={{ fontSize: size * 0.36 }}>
          {group ? <Users style={{ width: size * 0.45, height: size * 0.45 }} /> : initials}
        </div>
      )}
      {online && <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-background bg-online" />}
    </div>
  );
}
