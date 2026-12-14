import type { ReactNode } from "react";
import { useNxa } from "@/lib/nxa-store";
import { AuthScreen } from "./AuthScreen";

/** Centers the phone-sized app on large screens and gates it behind sign-in. */
export function AppFrame({ children }: { children: ReactNode }) {
  const { hydrated, me } = useNxa();
  return (
    <div className="min-h-dvh bg-backdrop">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-lg flex-col bg-background sm:border-x sm:border-border">
        {!hydrated ? (
          <div className="flex flex-1 items-center justify-center"><div className="h-14 w-14 animate-pulse rounded-[22px] bg-brand" /></div>
        ) : me ? children : <AuthScreen />}
      </div>
    </div>
  );
}
