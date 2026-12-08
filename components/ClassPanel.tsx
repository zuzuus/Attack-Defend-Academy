"use client";

import { useEffect, useState } from "react";
import { LogOut, Users } from "lucide-react";
import { FormMessage } from "./AuthForm";
import GameButton from "./GameButton";

interface JoinedClass {
  id: string;
  name: string;
  joinedAt: string;
}

/** Profile panel: the classes a player is in, and a form to join one by code. */
export default function ClassPanel() {
  const [classes, setClasses] = useState<JoinedClass[] | null>(null);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/classes", { cache: "no-store" })
      .then((res) => res.json())
      .then((body) => {
        if (cancelled) return;
        if (!body?.success) throw new Error(body?.error);
        setClasses(body.data.joined);
      })
      .catch(() => {
        if (!cancelled) setMessage({ kind: "error", text: "Could not load your classes." });
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  async function join(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/classes/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const body = await res.json().catch(() => null);
    setBusy(false);
    if (!res.ok || !body?.success) {
      setMessage({ kind: "error", text: body?.error ?? "Could not join that class." });
      return;
    }
    setCode("");
    setMessage({ kind: "info", text: `You joined ${body.data.name}!` });
    setReload((n) => n + 1);
  }

  async function leave(c: JoinedClass) {
    if (!window.confirm(`Leave ${c.name}? Your teacher will no longer see you in this class.`)) return;
    const res = await fetch(`/api/classes/${c.id}/membership`, { method: "DELETE" });
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.success) {
      setMessage({ kind: "error", text: body?.error ?? "Could not leave that class." });
      return;
    }
    setMessage({ kind: "info", text: `You left ${c.name}.` });
    setReload((n) => n + 1);
  }

  return (
    <section className="panel-navy mt-6 p-5">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold">
        <Users className="size-5 text-sun" aria-hidden /> My classes
      </h2>

      {classes === null ? (
        <p role="status" className="mt-3 text-white/70">
          Loading...
        </p>
      ) : classes.length === 0 ? (
        <p className="mt-3 text-white/80">You&apos;re not in a class yet. Ask your teacher for a class code.</p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-3">
          {classes.map((c) => (
            <li key={c.id} className="flex items-center gap-2 rounded-md border-[3px] border-[#1d1b44] bg-navy-light py-1.5 pl-3 pr-1.5">
              <span className="font-display font-bold">{c.name}</span>
              <button
                type="button"
                onClick={() => leave(c)}
                aria-label={`Leave ${c.name}`}
                title="Leave class"
                className="rounded p-1 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={join} className="mt-4 flex flex-wrap items-center gap-3">
        <label htmlFor="classCode" className="font-display font-bold">
          Class code
        </label>
        <input
          id="classCode"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
          placeholder="ABC234"
          inputMode="text"
          autoComplete="off"
          required
          minLength={6}
          maxLength={6}
          className="w-32 rounded-md border-[3px] border-[#1d1b44] bg-white px-3 py-1.5 font-display text-lg font-bold uppercase tracking-widest text-ink outline-none focus:border-sun"
        />
        <GameButton type="submit" variant="mint" disabled={busy || code.length !== 6}>
          {busy ? "Joining..." : "Join Class"}
        </GameButton>
      </form>

      {message && (
        <div className="mt-3 max-w-md">
          <FormMessage kind={message.kind}>{message.text}</FormMessage>
        </div>
      )}
    </section>
  );
}
