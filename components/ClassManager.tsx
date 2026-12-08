"use client";

import { useEffect, useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import { FormMessage } from "./AuthForm";
import GameButton from "./GameButton";

interface OwnedClass {
  id: string;
  name: string;
  joinCode: string;
  members: number;
}

interface Props {
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

/** Teacher dashboard: pick a class to filter by, create classes, share join codes. */
export default function ClassManager({ selectedId, onSelect }: Props) {
  const [classes, setClasses] = useState<OwnedClass[]>([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "error" | "info"; text: string } | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/classes", { cache: "no-store" })
      .then((res) => res.json())
      .then((body) => {
        if (cancelled) return;
        if (!body?.success) throw new Error(body?.error);
        setClasses(body.data.owned);
      })
      .catch(() => {
        if (!cancelled) setMessage({ kind: "error", text: "Could not load your classes." });
      });
    return () => {
      cancelled = true;
    };
  }, [reload]);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const body = await res.json().catch(() => null);
    setBusy(false);
    if (!res.ok || !body?.success) {
      setMessage({ kind: "error", text: body?.error ?? "Could not create the class." });
      return;
    }
    setName("");
    setMessage({ kind: "info", text: `${body.data.name} created. Share the code ${body.data.joinCode} with your students.` });
    setReload((n) => n + 1);
    onSelect(body.data.id);
  }

  async function remove(c: OwnedClass) {
    if (!window.confirm(`Delete ${c.name}? Students stay registered and keep their progress; only the class is removed.`)) return;
    const res = await fetch(`/api/classes/${c.id}`, { method: "DELETE" });
    const body = await res.json().catch(() => null);
    if (!res.ok || !body?.success) {
      setMessage({ kind: "error", text: body?.error ?? "Could not delete the class." });
      return;
    }
    if (selectedId === c.id) onSelect(null);
    setMessage({ kind: "info", text: `${c.name} deleted.` });
    setReload((n) => n + 1);
  }

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setMessage({ kind: "info", text: `Copied ${code}.` });
    } catch {
      setMessage({ kind: "info", text: `Class code: ${code}` });
    }
  }

  const chip = (active: boolean) =>
    `rounded-md border-[3px] border-[#1d1b44] px-3 py-1.5 font-display font-bold ${
      active ? "bg-sun text-ink" : "bg-navy-light hover:bg-pixel-blue"
    }`;

  const selected = classes.find((c) => c.id === selectedId);

  return (
    <section className="panel-navy mt-8 p-5">
      <h2 className="font-display text-xl font-bold">Classes</h2>

      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Show students from">
        <button type="button" className={chip(selectedId === null)} aria-pressed={selectedId === null} onClick={() => onSelect(null)}>
          All students
        </button>
        {classes.map((c) => (
          <button
            key={c.id}
            type="button"
            className={chip(selectedId === c.id)}
            aria-pressed={selectedId === c.id}
            onClick={() => onSelect(c.id)}
          >
            {c.name} <span className="opacity-70">({c.members})</span>
          </button>
        ))}
      </div>

      {selected && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-md border-[3px] border-[#1d1b44] bg-navy-light px-4 py-3">
          <span className="font-display font-bold text-lavender">Join code</span>
          <span className="rounded bg-cream px-3 py-1 font-display text-2xl font-bold tracking-[0.3em] text-ink">{selected.joinCode}</span>
          <button
            type="button"
            onClick={() => copy(selected.joinCode)}
            className="flex items-center gap-1 font-display text-sm font-bold text-lavender hover:text-white"
          >
            <Copy className="size-4" aria-hidden /> Copy
          </button>
          <button
            type="button"
            onClick={() => remove(selected)}
            className="ml-auto flex items-center gap-1 font-display text-sm font-bold text-wrong hover:text-white"
          >
            <Trash2 className="size-4" aria-hidden /> Delete class
          </button>
        </div>
      )}

      <form onSubmit={create} className="mt-4 flex flex-wrap items-center gap-3">
        <label htmlFor="className" className="sr-only">
          New class name
        </label>
        <input
          id="className"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New class name, e.g. Year 9 Cyber"
          minLength={2}
          maxLength={40}
          required
          className="min-w-0 flex-1 rounded-md border-[3px] border-[#1d1b44] bg-white px-3 py-1.5 text-ink outline-none focus:border-sun sm:max-w-xs"
        />
        <GameButton type="submit" icon={Plus} variant="mint" disabled={busy}>
          {busy ? "Creating..." : "Create Class"}
        </GameButton>
      </form>

      {message && (
        <div className="mt-3 max-w-xl">
          <FormMessage kind={message.kind}>{message.text}</FormMessage>
        </div>
      )}
    </section>
  );
}
