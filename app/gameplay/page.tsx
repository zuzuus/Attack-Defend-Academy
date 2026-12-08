"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, CircleHelp, Flag, Home, Mail, MousePointer2, Paperclip, Shield, Star, Swords, TriangleAlert, X } from "lucide-react";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen, { HUD_BUTTON } from "@/components/GameScreen";
import PixelSprite from "@/components/PixelSprite";
import { MISSIONS, getMission, type Mission } from "@/data/missions";
import { QUESTIONS, type Scenario } from "@/data/questions";
import { XP_PER_CORRECT, completeMission, useHydrated, useProgress } from "@/lib/progress";
import { saveAttemptOnline } from "@/lib/saveAttempt";
import type { Team } from "@/lib/types";

/** The room: window, pinboard, desk, player and the computer showing the scenario. */
function OfficeScene({ scenario, isRed }: { scenario: Scenario; isRed: boolean }) {
  return (
    <section
      className="panel-navy relative flex min-h-[400px] flex-col justify-end overflow-hidden p-0 pb-[4.375rem] sm:min-h-[430px]"
      aria-label="Scenario"
    >
      {/* Wall */}
      <div className="absolute inset-1.5 rounded-md bg-[#5a5fb4] bg-[linear-gradient(90deg,rgb(0_0_0/0.06)_50%,transparent_50%)] bg-[length:28px_100%]" />

      {/* Window with the night city */}
      <div className="absolute left-5 top-5 hidden h-36 w-32 rounded-sm border-4 border-[#1d1b44] bg-[#e6e9ff] p-1.5 sm:block" aria-hidden>
        <div className="relative grid h-full grid-cols-2 gap-1.5">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="relative overflow-hidden bg-[linear-gradient(#2a2c6b,#6b76cc)]">
              <div className="absolute bottom-0 left-1 h-6 w-4 bg-[#25275f]" />
              <div className="absolute bottom-0 right-1 h-9 w-5 bg-[#25275f]" />
              <div className="absolute bottom-5 right-2.5 size-1 bg-sun" />
            </div>
          ))}
        </div>
      </div>

      {/* Pinboard with sticky notes */}
      <div className="absolute right-6 top-16 hidden h-20 w-24 rounded-sm border-4 border-[#1d1b44] bg-[#c99460] md:block" aria-hidden>
        <span className="absolute left-2 top-2 size-6 rotate-[-6deg] bg-sun" />
        <span className="absolute left-10 top-3 size-5 rotate-[5deg] bg-[#9fe0d4]" />
        <span className="absolute left-5 top-9 size-6 rotate-[3deg] bg-rose" />
        <span className="absolute right-2 top-9 size-4 bg-cream" />
      </div>

      {isRed && (
        <span className="absolute right-4 top-4 z-10 flex items-center gap-1.5 rounded-md border-[3px] border-[#1d1b44] bg-sun px-2 py-0.5 font-display text-sm font-bold text-ink">
          <TriangleAlert className="size-4" aria-hidden /> Training Lab · Simulation
        </span>
      )}

      {/* Desk */}
      <div className="absolute inset-x-1.5 bottom-1.5 h-16 rounded-b-md border-t-[3px] border-[#1d1b44] bg-[#b07445]">
        <div className="h-3 border-b-[3px] border-[#1d1b44] bg-[#c98a56]" />
      </div>

      {/* Things standing on the desk: computer (screen, neck, base on one centre line) and a plant */}
      <div className="relative z-[1] mt-16 flex items-end justify-center gap-5 px-4 sm:pl-44 sm:pr-6">
        <div className="flex w-full max-w-[420px] flex-col items-center">
          <div className="w-full rounded-xl border-[3px] border-[#1d1b44] bg-blue-team p-3 shadow-[inset_0_3px_0_rgb(255_255_255/0.3)]">
            <div className="rounded-md border-[3px] border-[#1d1b44] bg-[#cfdcff] p-2.5">
              <div key={scenario.body} className="animate-pop overflow-hidden rounded border-[3px] border-[#1d1b44] bg-white text-ink">
                <div className="flex items-center gap-2 bg-[#3561c4] px-2 py-1 text-white">
                  <Star className="size-4 fill-rose text-rose" aria-hidden />
                  <span className="font-display text-base font-bold">{scenario.window}</span>
                  <span className="ml-auto flex items-center gap-1" aria-hidden>
                    <span className="h-0.5 w-3 bg-white" />
                    <X className="size-4" strokeWidth={3} />
                  </span>
                </div>
                <div className="space-y-1 px-3 py-2 text-[15px] leading-snug">
                  {scenario.from && (
                    <p className="font-bold">
                      <span className="text-red-team">From:</span> {scenario.from}
                    </p>
                  )}
                  {scenario.address && <p className="break-all text-sm font-semibold text-ink/50">&lt;{scenario.address}&gt;</p>}
                  {scenario.subject && (
                    <p className="font-bold">
                      <span className="text-red-team">Subject:</span> {scenario.subject}
                    </p>
                  )}
                  {scenario.attachment && (
                    <p className="flex items-center gap-1.5 break-all font-bold">
                      <Paperclip className="size-4 shrink-0 text-red-team" aria-hidden /> {scenario.attachment}
                    </p>
                  )}
                  {(scenario.from || scenario.subject || scenario.attachment) && <hr className="!my-2 border-t-2 border-[#cfdcff]" />}
                  <p className="font-semibold">{scenario.body}</p>
                  {scenario.link && (
                    <p className="flex items-center gap-1 font-semibold">
                      <span className="break-all text-blue-team underline decoration-2">https://{scenario.link}</span>
                      <MousePointer2 className="size-5 shrink-0 fill-white text-ink" aria-hidden />
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="h-5 w-12 border-x-[3px] border-[#1d1b44] bg-[#2a4ea3]" />
          <div className="h-3 w-32 rounded-t-md border-[3px] border-b-0 border-[#1d1b44] bg-[#e6e9ff]" />
        </div>
        <PixelSprite name="plant" scale={5} className="hidden shrink-0 sm:block" />
      </div>

      {/* Player at the desk */}
      <PixelSprite
        name={isRed ? "hacker" : "studentBack"}
        scale={8}
        label="You"
        className="absolute -bottom-2 left-10 z-[2] hidden sm:block"
      />
    </section>
  );
}

/** Plays one run of a mission. Re-mounted (fresh state) for every new run. */
function MissionRunner({ mission, team }: { mission: Mission; team: Team }) {
  const router = useRouter();
  const questions = QUESTIONS[mission.id][team];
  const isRed = team === "red";

  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]); // true = correct
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(false);

  const q = questions[index];
  const isLast = index === questions.length - 1;
  const correct = submitted && choice !== null && q.choices[choice].correct;
  const xpSoFar = answers.filter(Boolean).length * XP_PER_CORRECT;

  const submit = () => {
    if (choice === null || submitted) return;
    setSubmitted(true);
    setAnswers((a) => [...a, q.choices[choice].correct]);
  };

  const next = () => {
    if (isLast) {
      const score = answers.filter(Boolean).length;
      completeMission(mission.id, team, score, questions.length);
      saveAttemptOnline(mission.id, team, score, questions.length);
      setDone(true);
      router.push("/results");
      return;
    }
    setIndex(index + 1);
    setChoice(null);
    setSubmitted(false);
    setShowHint(false);
  };

  let guideText =
    index === 0
      ? isRed
        ? "Welcome to the training lab! Everything here is pretend. Study Shady Sam's tricks so you can spot them in real life."
        : "Look at the screen carefully. Does it look legitimate? Choose the best action to stay safe!"
      : "Read the screen carefully, then pick your answer. Press ? if you'd like a hint.";
  if (showHint && !submitted) guideText = q.hint;
  if (submitted) guideText = correct ? `Brilliant! ${q.explanation}` : `Not quite — ${q.explanation}`;

  return (
    <GameScreen hud={false}>
      {/* Mission HUD */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="panel-navy flex items-center gap-3 py-1.5 pl-1.5 pr-4">
          <span className="rounded-md border-[3px] border-[#1d1b44] bg-rose p-1.5 text-ink">
            <Mail className="size-5" strokeWidth={2.5} aria-hidden />
          </span>
          <span className="font-display text-xl font-bold">Mission: {mission.name}</span>
        </div>
        <span
          className={`flex items-center gap-1.5 rounded-md border-[3px] border-[#1d1b44] px-2.5 py-1 font-display text-base font-bold text-white ${
            isRed ? "bg-red-team" : "bg-blue-team"
          }`}
        >
          {isRed ? <Swords className="size-4" aria-hidden /> : <Shield className="size-4" aria-hidden />}
          {isRed ? "Red Team" : "Blue Team"}
        </span>
        <div className="panel-navy flex items-center gap-2 px-4 py-2" aria-label={`Question ${index + 1} of ${questions.length}`}>
          <span className="mr-1 font-display text-lg font-bold">
            Progress <span className="text-lavender">{index + 1}/{questions.length}</span>
          </span>
          {questions.map((_, i) => (
            <span
              key={i}
              className={`size-5 rounded-sm border-2 border-[#1d1b44] ${
                i < answers.length ? (answers[i] ? "bg-correct" : "bg-wrong") : i === index ? "bg-sun" : "bg-[#6b6f9e]"
              }`}
            />
          ))}
        </div>
        <span className="panel-navy px-3 py-2 font-display text-lg font-bold text-sun">+{xpSoFar} XP</span>
        <div className="ml-auto flex gap-3">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            aria-pressed={showHint}
            aria-label="Hint"
            title="Hint"
            className="rounded-lg border-[3px] border-[#1d1b44] bg-[#c9a7f5] p-2 text-ink shadow-[inset_0_3px_0_rgb(255_255_255/0.4),0_4px_0_#1d1b44] hover:-translate-y-0.5"
          >
            <CircleHelp className="size-6" strokeWidth={2.5} />
          </button>
          <Link href="/missions" className={HUD_BUTTON}>
            Quit
          </Link>
          <Link href="/" aria-label="Home" className={HUD_BUTTON}>
            <Home className="size-5" strokeWidth={2.5} aria-hidden />
          </Link>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_360px]">
        <OfficeScene scenario={q.scenario} isRed={isRed} />

        {/* Question panel */}
        <section className="panel-navy flex flex-col p-5" aria-label="Question">
          <p className="font-display text-sm font-bold text-lavender">
            {isRed ? "Training Lab · " : ""}Question {index + 1}
          </p>
          <h2 className="font-display text-2xl font-bold leading-tight">{q.prompt}</h2>

          <div key={index} className="mt-4 grid gap-3" role="radiogroup" aria-label="Answers">
            {q.choices.map((c, i) => {
              const isPicked = choice === i;
              let style = "bg-lavender-light hover:bg-white hover:-translate-y-0.5";
              if (submitted) {
                if (c.correct) style = "bg-correct";
                else if (isPicked) style = "bg-wrong animate-shake";
                else style = "bg-lavender-light opacity-60";
              } else if (isPicked) {
                style = "bg-sun";
              }
              return (
                <button
                  key={c.text}
                  type="button"
                  role="radio"
                  aria-checked={isPicked}
                  disabled={submitted || done}
                  onClick={() => setChoice(i)}
                  className={`flex items-center gap-3 rounded-lg border-[3px] border-[#1d1b44] px-3 py-2.5 text-left font-bold text-ink shadow-[0_3px_0_#1d1b44] transition-transform duration-100 ${style}`}
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border-[3px] border-[#1d1b44] bg-white">
                    {submitted && c.correct ? (
                      <Check className="size-4 text-mint-dark" strokeWidth={4} />
                    ) : submitted && isPicked ? (
                      <X className="size-4 text-red-team" strokeWidth={4} />
                    ) : isPicked ? (
                      <span className="size-2.5 rounded-full bg-ink" />
                    ) : null}
                  </span>
                  {c.text}
                </button>
              );
            })}
          </div>

          {done ? (
            <div className="mt-5 text-center">
              <p className="font-display text-xl font-bold text-sun">Mission complete!</p>
              <GameButton href="/results" icon={Flag} className="mt-3">
                See Results
              </GameButton>
            </div>
          ) : !submitted ? (
            <GameButton onClick={submit} disabled={choice === null} className="mx-auto mt-5 w-40 text-xl">
              Submit
            </GameButton>
          ) : (
            <div className="mt-5 animate-pop">
              <p className={`font-display text-2xl font-bold ${correct ? "text-correct" : "text-wrong"}`}>
                {correct ? `Correct! +${XP_PER_CORRECT} XP` : "Not quite!"}
              </p>
              <ul className="mt-2 space-y-1.5 text-sm text-white/90">
                {q.choices.map((c) => (
                  <li key={c.text} className="flex gap-2">
                    {c.correct ? (
                      <Check className="mt-0.5 size-4 shrink-0 text-correct" strokeWidth={3} aria-hidden />
                    ) : (
                      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-wrong" strokeWidth={3} aria-hidden />
                    )}
                    <span>{c.why}</span>
                  </li>
                ))}
              </ul>
              <GameButton onClick={next} icon={isLast ? Flag : ArrowRight} className="mt-4 w-full text-xl">
                {isLast ? "Finish Mission" : "Continue"}
              </GameButton>
            </div>
          )}
        </section>
      </div>

      <DialogueBox className="mt-6">
        <p aria-live="polite">{guideText}</p>
      </DialogueBox>
    </GameScreen>
  );
}

export default function GameplayPage() {
  const progress = useProgress();
  const hydrated = useHydrated();
  const mission = getMission(progress.missionId) ?? MISSIONS[0];

  if (!hydrated) {
    return (
      <GameScreen hud={false}>
        <p className="mt-20 text-center font-display text-2xl font-bold text-white">Loading mission…</p>
      </GameScreen>
    );
  }

  // A new key (new run, team or mission) gives the runner a completely fresh start.
  return <MissionRunner key={`${mission.id}-${progress.team}-${progress.runId}`} mission={mission} team={progress.team} />;
}
