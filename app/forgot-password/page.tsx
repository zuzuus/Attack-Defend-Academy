"use client";

import { useState } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { AuthPanel, Field, FormMessage } from "@/components/AuthForm";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen, { Ribbon } from "@/components/GameScreen";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setBusy(false);

    // Same message whether or not the email has an account, so accounts can't be guessed.
    if (error && error.status !== 400) return setError("Could not send the email right now. Please try again.");
    setSent(true);
  }

  return (
    <GameScreen back={{ href: "/login", label: "Log in" }}>
      <Ribbon>Reset Password</Ribbon>

      <AuthPanel>
        {sent ? (
          <FormMessage kind="info">
            If an account uses that email, a reset link is on its way. Open it on this device to choose a new password.
          </FormMessage>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <Field label="Email" name="email" type="email" value={email} onChange={setEmail} autoComplete="email" />
            {error && <FormMessage kind="error">{error}</FormMessage>}
            <GameButton type="submit" icon={Send} disabled={busy} className="w-full">
              {busy ? "Sending..." : "Send Reset Link"}
            </GameButton>
          </form>
        )}
        <p className="mt-5 text-center text-sm text-ink">
          Remembered it?{" "}
          <Link href="/login" className="font-bold text-blue-team underline">
            Back to log in
          </Link>
        </p>
      </AuthPanel>

      <DialogueBox className="mx-auto mt-8 max-w-3xl">
        <p>Real reset emails only ever link back to this site. If a reset email looks odd, that&apos;s phishing!</p>
      </DialogueBox>
    </GameScreen>
  );
}
