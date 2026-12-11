"use client";
import { FormEvent, useEffect, useState } from "react";
import { getSupabase, allowedEmail } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";
import {
  LockKeyhole,
  Mail,
  ArrowRight,
  LoaderCircle,
  Cloud,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import Kanban from "@/components/kanban";

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [configError, setConfigError] = useState(false);

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase || !allowedEmail) {
      setConfigError(true);
      setChecking(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      const current = data.session?.user || null;
      if (
        current &&
        allowedEmail &&
        current.email?.toLowerCase() !== allowedEmail
      ) {
        void supabase.auth.signOut();
        setUser(null);
      } else setUser(current);
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const current = session?.user || null;
        if (
          current &&
          allowedEmail &&
          current.email?.toLowerCase() !== allowedEmail
        ) {
          void supabase.auth.signOut();
          setUser(null);
        } else setUser(current);
      },
    );
    return () => listener.subscription.unsubscribe();
  }, []);

  const login = async (event: FormEvent) => {
    event.preventDefault();
    const supabase = getSupabase();
    if (!supabase) return;
    if (!allowedEmail) {
      toast.error(
        "Set NEXT_PUBLIC_ALLOWED_EMAIL in your .env.local file first.",
      );
      return;
    }
    if (email.trim().toLowerCase() !== allowedEmail) {
      toast.error("This account is not authorized.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (error) toast.error(error.message);
    else toast.success("Welcome back");
  };
  const logout = async () => {
    await getSupabase()?.auth.signOut();
    setUser(null);
  };

  if (checking)
    return (
      <main className="flex min-h-screen items-center justify-center text-sm text-[#999aa2]">
        <LoaderCircle size={18} className="mr-2 animate-spin" /> Checking your
        session…
      </main>
    );
  if (configError)
    return (
      <main className="flex min-h-screen items-center justify-center px-5">
        <div className="max-w-lg rounded-2xl border border-[#34353b] bg-[#191a1e] p-7">
          <h1 className="text-xl font-semibold">
            Connect your Supabase project
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#a1a2aa]">
            Create a <code className="text-violet-300">.env.local</code> file in
            the project root and add your Supabase URL, publishable/anon key,
            and allowed email. See{" "}
            <code className="text-violet-300">README.md</code> for setup
            instructions.
          </p>
        </div>
      </main>
    );
  if (user)
    return (
      <Kanban userId={user.id} email={user.email || ""} onLogout={logout} />
    );
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
      <div className="pointer-events-none absolute left-1/2 -top-55 h-125 w-175 -translate-x-1/2 rounded-full bg-violet-500/9 blur-[110px]" />
      <div className="relative w-full max-w-102.5">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-linear-to-br from-[#a99af7] to-[#6f60c9] text-2xl font-bold text-white shadow-xl shadow-violet-950/40">
            K
          </div>
          <h1 className="text-[26px] font-semibold tracking-tight">
            Your space. Your pace.
          </h1>
          <p className="mt-2 text-sm text-[#858791]">
            Sign in to open your personal board.
          </p>
        </div>
        <form
          onSubmit={login}
          className="rounded-2xl border border-[#34353b] bg-[#191a1e] p-6 shadow-2xl shadow-black/20 sm:p-7"
        >
          <div className="mb-6 flex items-center gap-2 text-sm font-medium text-[#e9e9ed]">
            <LockKeyhole size={16} className="text-[#a99af7]" /> Private sign in
          </div>
          <label
            className="mb-2 block text-xs font-medium text-[#a5a6ae]"
            htmlFor="email"
          >
            Email address
          </label>
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-[#383940] bg-[#121316] px-3">
            <Mail size={15} className="text-[#777983]" />
            <input
              id="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-[#5e6068]"
            />
          </div>
          <label
            className="mb-2 block text-xs font-medium text-[#a5a6ae]"
            htmlFor="password"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            className="mb-5 h-11 w-full rounded-lg border border-[#383940] bg-[#121316] px-3 text-sm outline-none placeholder:text-[#5e6068] focus:border-[#8b7cf6]"
          />
          <button
            disabled={busy}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#a99af7] text-sm font-semibold text-[#17151f] transition hover:bg-[#b9adff] disabled:opacity-60"
          >
            {busy ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <>
                Sign in <ArrowRight size={16} />
              </>
            )}
          </button>
          <div className="mt-5 flex items-start gap-2 rounded-lg bg-[#222127] p-3 text-[11px] leading-5 text-[#9697a0]">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-[#63c99d]" />
            Private access only. New accounts and public registration are
            disabled in this app.
          </div>
        </form>
        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-[#64666f]">
          <Cloud size={13} /> Private board · Synced with Supabase
        </p>
      </div>
    </main>
  );
}
