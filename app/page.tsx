import { Map, Play } from "lucide-react";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen from "@/components/GameScreen";
import PixelSprite from "@/components/PixelSprite";

const WELCOME =
  "Welcome, adventurer! Learn cybersecurity by playing real-world inspired scenarios. Choose your side, complete missions and become a cyber defender!";

export default function HomePage() {
  return (
    <GameScreen>
      <section className="grid items-end gap-6 lg:grid-cols-[1fr_auto_1fr]">
        {/* Player character */}
        <div className="hidden flex-col items-center lg:flex">
          <PixelSprite name="student" scale={9} label="Your character" className="animate-float" />
          <span className="panel-navy mt-3 px-3 py-1 font-display text-base font-bold">You</span>
        </div>

        {/* Title + menu */}
        <div className="flex flex-col items-center text-center">
          <PixelSprite name="shieldLogo" scale={4} label="Academy shield" className="animate-float drop-shadow-[5px_5px_0_rgb(0_0_0/0.35)]" />
          <h1 className="mt-4 pixel-title text-5xl text-sun sm:text-6xl">
            Attack <span className="text-rose">&amp;</span> Defend
            <span className="mt-1 block text-cream">Academy</span>
          </h1>
          <p className="mt-5 rounded-md border-[3px] border-[#1d1b44] bg-rose px-4 py-1 font-display text-lg font-bold text-ink shadow-[0_4px_0_#1d1b44]">
            An 8-Bit Cyber Awareness Adventure
          </p>

          <nav className="panel-navy mt-6 grid w-full max-w-xs gap-3 p-4" aria-label="Main menu">
            <GameButton href="/missions" icon={Play} className="w-full py-3.5 text-xl">
              Start Game
            </GameButton>
            <GameButton href="/missions" icon={Map} variant="blue" className="w-full">
              Missions
            </GameButton>
          </nav>
        </div>

        {/* Cyber Guide */}
        <div className="hidden flex-col items-center lg:flex">
          <PixelSprite name="guide" scale={9} label="Cyber Guide" className="animate-float [animation-delay:0.6s]" />
          <span className="panel-navy mt-3 px-3 py-1 font-display text-base font-bold">Cyber Guide</span>
        </div>
      </section>

      <DialogueBox className="mx-auto mt-8 max-w-3xl">
        <p>{WELCOME}</p>
      </DialogueBox>
    </GameScreen>
  );
}
