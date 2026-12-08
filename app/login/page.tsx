"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn } from "lucide-react";
import { AuthPanel, Field, FormMessage, safeNext } from "@/components/AuthForm";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen, { Ribbon } from "@/components/GameScreen";
import { setPlayerName } from "@/lib/progress";
import { createClient } from "@/lib/supabase/client";

/** Message when an email link (confirm or reset) sent the player back here. */
function LinkNotice() {
  const reason = useSearchParams().get("error");
  if (reason !== "link") return null;
  return <FormMessage kind="error">That email link has expired or was already used. Please log in or request a new one.</FormMessage>;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    const { data, error } = await createClient().auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setError(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message);
      setBusy(false);
      return;
    }

    const name = data.user.user_metadata?.display_name;
    if (typeof name === "string") setPlayerName(name);

    router.push(safeNext("/profile"));
    router.refresh();
  }

  return (
    <GameScreen back={{ href: "/", label: "Menu" }}>
      <Ribbon>Log In</Ribbon>

      <AuthPanel>
        <form onSubmit={onSubmit} className="space-y-4">
          <Suspense fallback={null}>
            <LinkNotice />
          </Suspense>
          <Field label="Email" name="email" type="email" value={email} onChange={setEmail} autoComplete="email" />
          <Field
            label="Password"
            name="password"
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
          <p className="-mt-2 text-right text-sm">
            <Link href="/forgot-password" className="font-bold text-blue-team underline">
              Forgot password?
            </Link>
          </p>
          {error && <FormMessage kind="error">{error}</FormMessage>}
          <GameButton type="submit" icon={LogIn} disabled={busy} className="w-full">
            {busy ? "Logging in..." : "Log In"}
          </GameButton>
        </form>
        <p className="mt-5 text-center text-sm text-ink">
          New cadet?{" "}
          <Link href="/register" className="font-bold text-blue-team underline">
            Create an account
          </Link>
        </p>
      </AuthPanel>

      <DialogueBox className="mx-auto mt-8 max-w-3xl">
        <p>Log in to save your missions to your account and see them on any device.</p>
      </DialogueBox>
    </GameScreen>
  );
}
