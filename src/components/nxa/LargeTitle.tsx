import type { ReactNode } from "react";
export function LargeTitle({ title, left, right }: { title: string; left?: ReactNode; right?: ReactNode }) {
  return (
    <header className="glass sticky top-0 z-10 px-4 pb-2 pt-[max(env(safe-area-inset-top),0.75rem)]">
      <div className="flex h-9 items-center justify-between text-primary">{left ?? <span />}<div className="flex items-center gap-4">{right}</div></div>
      <h1 className="text-[32px] font-bold leading-tight tracking-tight">{title}</h1>
    </header>
  );
}
