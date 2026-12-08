"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { AuthPanel, Field, FormMessage } from "@/components/AuthForm";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen, { Ribbon } from "@/components/GameScreen";
import { setPlayerName } from "@/lib/progress";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");

    const name = displayName.trim();
    if (name.length < 2 || name.length > 24) return setError("Display name must be 2–24 characters.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");

    setBusy(true);
    const { data, error } = await createClient().auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { display_name: name },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=/profile`,
      },
    });
    setBusy(false);

    if (error) return setError(error.message);

    // With email confirmation on, Supabase returns no session until the link is clicked.
    if (!data.session) {
      setInfo("Almost there! Check your email and click the link to confirm your account, then log in.");
      return;
    }

    setPlayerName(name);
    router.push("/profile");
    router.refresh();
  }

  return (
    <GameScreen back={{ href: "/", label: "Menu" }}>
      <Ribbon>Join the Academy</Ribbon>

      <AuthPanel>
        <form onSubmit={onSubmit} className="space-y-4">
          <Field
            label="Display name"
            name="displayName"
            value={displayName}
            onChange={setDisplayName}
            autoComplete="nickname"
            minLength={2}
            maxLength={24}
          />
          <Field label="Email" name="email" type="email" value={email} onChange={setEmail} autoComplete="email" />
          <Field
            label="Password (8+ characters)"
            name="password"
            type="password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            minLength={8}
          />
          <Field
            label="Confirm password"
            name="confirm"
            type="password"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            minLength={8}
          />
          {error && <FormMessage kind="error">{error}</FormMessage>}
          {info && <FormMessage kind="info">{info}</FormMessage>}
          <GameButton type="submit" icon={UserPlus} disabled={busy} className="w-full">
            {busy ? "Creating account..." : "Create Account"}
          </GameButton>
        </form>
        <p className="mt-5 text-center text-sm text-ink">
          Already enrolled?{" "}
          <Link href="/login" className="font-bold text-blue-team underline">
            Log in
          </Link>
        </p>
      </AuthPanel>

      <DialogueBox className="mx-auto mt-8 max-w-3xl">
        <p>Pick a display name your teacher will recognise. Never use your password from another site!</p>
      </DialogueBox>
    </GameScreen>
  );
}
