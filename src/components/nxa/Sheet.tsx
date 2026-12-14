import { X } from "lucide-react";
import type { ReactNode } from "react";

export function Sheet({ open, onClose, title, children, action }: { open: boolean; onClose: () => void; title: string; children: ReactNode; action?: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-overlay animate-in fade-in sm:items-center" onClick={onClose}>
      <div role="dialog" aria-label={title} className="flex max-h-[88dvh] w-full max-w-lg flex-col rounded-t-3xl bg-card animate-in slide-in-from-bottom-10 duration-300 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-border px-4 py-3">
          <button onClick={onClose} aria-label="Close" className="rounded-full bg-muted p-1.5"><X className="h-4 w-4" /></button>
          <h2 className="truncate text-center font-semibold">{title}</h2>
          <div className="min-w-7">{action}</div>
        </div>
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
