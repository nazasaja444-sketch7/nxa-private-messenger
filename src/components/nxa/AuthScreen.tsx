import { useState, type FormEvent } from "react";
import { Lock } from "lucide-react";
import { useNxa } from "@/lib/nxa-store";

export function AuthScreen() {
  const { login, register } = useNxa();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(mode === "login" ? login(username) : register({ name, username, code }));
  };
  const field = "w-full rounded-2xl bg-muted px-4 py-3.5 text-[15px] outline-hidden placeholder:text-muted-foreground focus:ring-2 focus:ring-ring";

  return (
    <div className="flex min-h-dvh flex-col justify-center px-6 py-10 animate-in fade-in duration-500">
      <div className="mx-auto mb-10 flex h-20 w-20 items-center justify-center rounded-[28px] bg-brand shadow-brand">
        <span className="text-2xl font-bold tracking-tight text-primary-foreground">NXA</span>
      </div>
      <h1 className="text-center text-3xl font-bold tracking-tight">{mode === "login" ? "Welcome back" : "Join NXA"}</h1>
      <p className="mx-auto mt-2 max-w-xs text-center text-sm text-muted-foreground">
        {mode === "login" ? "Private messaging for the people who matter." : "NXA is invitation only. Enter the code you received."}
      </p>
      <form onSubmit={submit} className="mx-auto mt-8 flex w-full max-w-sm flex-col gap-3">
        {mode === "register" && <input aria-label="Your name" className={field} placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />}
        <input aria-label="Username" className={field} placeholder="Username" autoCapitalize="none" value={username} onChange={(e) => setUsername(e.target.value)} />
        {mode === "register" && <input aria-label="Invitation code" className={`${field} font-mono uppercase tracking-widest`} placeholder="NXA-XXXXXX" value={code} onChange={(e) => setCode(e.target.value)} />}
        {error && <p role="alert" className="px-1 text-sm text-destructive">{error}</p>}
        <button type="submit" className="mt-2 rounded-2xl bg-primary py-3.5 font-semibold text-primary-foreground transition active:scale-[0.98]">
          {mode === "login" ? "Sign in" : "Create account"}
        </button>
        <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(null); }} className="py-2 text-sm text-primary">
          {mode === "login" ? "Have an invitation? Create an account" : "Already a member? Sign in"}
        </button>
      </form>
      <p className="mx-auto mt-8 flex max-w-xs items-center gap-1.5 text-center text-xs text-muted-foreground">
        <Lock className="h-3 w-3 shrink-0" /> Demo: sign in as “owner”, or register with code NXA-WELCOME.
      </p>
    </div>
  );
}
