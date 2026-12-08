import Link from "next/link";
import type { LucideIcon } from "lucide-react";

const VARIANTS = {
  yellow: "bg-sun text-ink hover:bg-[#ffd68f]",
  red: "bg-red-team text-white hover:bg-[#e2506a]",
  blue: "bg-blue-team text-white hover:bg-[#5583e6]",
  lavender: "bg-lavender-light text-ink hover:bg-white",
  pink: "bg-rose text-ink hover:bg-[#f5a3bd]",
  mint: "bg-mint text-ink hover:bg-[#86d8a4]",
};

interface Props {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: keyof typeof VARIANTS;
  icon?: LucideIcon;
  disabled?: boolean;
  className?: string;
  /** Use "submit" inside a <form> */
  type?: "button" | "submit";
}

/** Chunky 8-bit button. Renders a Link when `href` is given, otherwise a <button>. */
export default function GameButton({ children, href, onClick, variant = "yellow", icon: Icon, disabled, className = "", type = "button" }: Props) {
  const classes = [
    "inline-flex items-center justify-center gap-2 rounded-lg border-[3px] border-[#1d1b44] px-5 py-2.5 font-display text-lg font-bold leading-none",
    "shadow-[inset_0_3px_0_rgb(255_255_255/0.35),inset_0_-4px_0_rgb(0_0_0/0.22),0_4px_0_#1d1b44] transition-transform duration-100",
    disabled
      ? "cursor-not-allowed bg-[#c9c5dd] text-ink/60"
      : `${VARIANTS[variant]} hover:-translate-y-0.5 active:translate-y-1 active:shadow-[inset_0_3px_0_rgb(255_255_255/0.35)]`,
    className,
  ].join(" ");

  const content = (
    <>
      {Icon && <Icon className="size-5 shrink-0" strokeWidth={2.5} aria-hidden />}
      <span>{children}</span>
    </>
  );

  if (href && !disabled) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {content}
    </button>
  );
}
