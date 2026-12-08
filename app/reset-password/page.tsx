"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";
import { AuthPanel, Field, FormMessage } from "@/components/AuthForm";
import GameButton from "@/components/GameButton";
import GameScreen, { Ribbon } from "@/components/GameScreen";
import { createClient } from "@/lib/supabase/client";
import { useAuthUser } from "@/lib/supabase/useAuthUser";

/** Reached from the reset email via /auth/callback, which signs the user in first. */
export default function ResetPasswordPage() {
  const router = useRouter();
  const { user, loading } = useAuthUser();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");

    setBusy(true);
    const { error } = await createClient().auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(error.message);

    router.push("/profile");
    router.refresh();
  }

  return (
    <GameScreen back={{ href: "/", label: "Menu" }}>
      <Ribbon>New Password</Ribbon>

      <AuthPanel>
        {loading ? (
          <p role="status" className="text-ink">
            Checking your reset link...
          </p>
        ) : !user ? (
          <div className="space-y-4">
            <FormMessage kind="error">This reset link has expired or was already used.</FormMessage>
            <p className="text-center text-sm text-ink">
              <Link href="/forgot-password" className="font-bold text-blue-team underline">
                Send a new link
              </Link>
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <Field
              label="New password (8+ characters)"
              name="password"
              type="password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
              minLength={8}
            />
            <Field
              label="Confirm new password"
              name="confirm"
              type="password"
              value={confirm}
              onChange={setConfirm}
              autoComplete="new-password"
              minLength={8}
            />
            {error && <FormMessage kind="error">{error}</FormMessage>}
            <GameButton type="submit" icon={KeyRound} disabled={busy} className="w-full">
              {busy ? "Saving..." : "Save Password"}
            </GameButton>
          </form>
        )}
      </AuthPanel>
    </GameScreen>
  );
}
