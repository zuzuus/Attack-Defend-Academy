import type { SpriteName } from "@/data/sprites";
import PixelSprite from "./PixelSprite";

interface Props {
  speaker?: string;
  sprite?: SpriteName;
  children: React.ReactNode;
  className?: string;
}

/** RPG-style dialogue: character portrait, name tag and a speech box. */
export default function DialogueBox({ speaker = "Cyber Guide", sprite = "guide", children, className = "" }: Props) {
  return (
    <div className={`flex items-end gap-3 sm:gap-4 ${className}`}>
      <div className="panel-navy shrink-0 bg-navy-light p-2">
        <PixelSprite name={sprite} scale={5} label={speaker} className="animate-float" />
      </div>
      <div className="relative min-w-0 flex-1 pt-4">
        <span className="absolute left-4 top-0 z-10 rounded-md border-[3px] border-[#1d1b44] bg-[#8a63d2] px-3 py-0.5 font-display text-base font-bold text-white">
          {speaker}
        </span>
        <div className="panel-cream px-5 pb-4 pt-6 text-base font-bold leading-relaxed sm:text-[17px]">{children}</div>
      </div>
    </div>
  );
}
