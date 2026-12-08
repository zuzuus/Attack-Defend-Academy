"use client";

/** Shared pieces for the login and register screens, in the game's panel style. */

export function AuthPanel({ children }: { children: React.ReactNode }) {
  return <div className="panel-cream mx-auto mt-8 w-full max-w-md p-6 sm:p-8">{children}</div>;
}

interface FieldProps {
  label: string;
  name: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
}

export function Field({ label, name, type = "text", value, onChange, autoComplete, minLength, maxLength }: FieldProps) {
  return (
    <label className="block">
      <span className="font-display text-base font-bold text-ink">{label}</span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={maxLength}
        required
        className="mt-1 w-full rounded-md border-[3px] border-[#1d1b44] bg-white px-3 py-2 text-ink shadow-[inset_0_3px_0_rgb(0_0_0/0.08)] outline-none focus:border-pixel-blue"
      />
    </label>
  );
}

export function FormMessage({ kind, children }: { kind: "error" | "info"; children: React.ReactNode }) {
  const style = kind === "error" ? "bg-wrong/25 border-wrong" : "bg-mint/30 border-mint-dark";
  return (
    <p role={kind === "error" ? "alert" : "status"} className={`rounded-md border-2 px-3 py-2 text-sm font-bold text-ink ${style}`}>
      {children}
    </p>
  );
}

/** Only follow ?next= when it is a path on this site. */
export function safeNext(fallback: string) {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
