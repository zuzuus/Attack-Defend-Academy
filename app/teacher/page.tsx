"use client";

import { Fragment, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import DialogueBox from "@/components/DialogueBox";
import GameButton from "@/components/GameButton";
import GameScreen, { Ribbon } from "@/components/GameScreen";
import ClassManager from "@/components/ClassManager";
import StudentDetail from "@/components/StudentDetail";
import { MISSIONS } from "@/data/missions";

interface Student {
  id: string;
  displayName: string;
  joinedAt: string;
  attempts: number;
  missionsCompleted: number;
  totalXp: number;
  level: number;
  averageScore: number | null;
  lastActive: string | null;
}

const formatDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "—";

export default function TeacherPage() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[] | null>(null);
  const [error, setError] = useState("");
  const [forbidden, setForbidden] = useState(false);
  const [retry, setRetry] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [classId, setClassId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const query = classId ? `?classId=${encodeURIComponent(classId)}` : "";
    fetch(`/api/teacher/students${query}`, { cache: "no-store" })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (cancelled) return;
        if (res.status === 401) return router.replace("/login?next=/teacher");
        if (res.status === 403) return setForbidden(true);
        if (!res.ok || !body?.success) throw new Error(body?.error ?? `HTTP ${res.status}`);
        setError("");
        setStudents(body.data.students);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Teacher API error:", err);
        setError("Unable to load students. Please try again.");
      });
    return () => {
      cancelled = true;
    };
  }, [retry, router, classId]);

  const totalRuns = students?.reduce((n, s) => n + s.attempts, 0) ?? 0;
  const active = students?.filter((s) => s.attempts > 0).length ?? 0;

  return (
    <GameScreen back={{ href: "/profile", label: "Profile" }}>
      <Ribbon>Teacher Dashboard</Ribbon>

      {forbidden ? (
        <DialogueBox className="mx-auto mt-8 max-w-3xl">
          <p role="alert">This dashboard is for teachers only. Ask your administrator to give your account the teacher role.</p>
        </DialogueBox>
      ) : error ? (
        <>
          <DialogueBox className="mx-auto mt-8 max-w-3xl">
            <p role="alert">{error}</p>
          </DialogueBox>
          <div className="mt-6 flex justify-center">
            <GameButton icon={RotateCcw} onClick={() => setRetry((n) => n + 1)}>
              Try Again
            </GameButton>
          </div>
        </>
      ) : !students ? (
        <DialogueBox className="mx-auto mt-8 max-w-3xl">
          <p role="status">Loading students...</p>
        </DialogueBox>
      ) : (
        <>
          <ClassManager
            selectedId={classId}
            onSelect={(id) => {
              setOpenId(null);
              setClassId(id);
            }}
          />

          <section aria-label="Class summary" className="mt-6 grid grid-cols-3 gap-4">
            {[
              { label: "Students", value: students.length },
              { label: "Active", value: active },
              { label: "Runs played", value: totalRuns },
            ].map((s) => (
              <div key={s.label} className="panel-cream px-4 py-3 text-center">
                <p className="font-display text-3xl font-bold text-ink">{s.value}</p>
                <p className="font-display text-sm font-bold text-ink/70">{s.label}</p>
              </div>
            ))}
          </section>

          <section className="panel-navy mt-6 overflow-x-auto p-5">
            <h2 className="font-display text-xl font-bold">Students</h2>
            <p className="text-sm text-white/70">Select a name to see that student&apos;s missions and recent runs.</p>
            {students.length === 0 ? (
              <p className="mt-3 text-white/80">
                {classId ? "No students in this class yet. Share the join code above." : "No students have registered yet."}
              </p>
            ) : (
              <table className="mt-3 w-full min-w-[640px] text-left text-sm">
                <thead className="font-display text-base text-lavender">
                  <tr>
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3 text-right">Level</th>
                    <th className="py-2 pr-3 text-right">XP</th>
                    <th className="py-2 pr-3 text-right">Missions</th>
                    <th className="py-2 pr-3 text-right">Runs</th>
                    <th className="py-2 pr-3 text-right">Avg score</th>
                    <th className="py-2 text-right">Last active</th>
                  </tr>
                </thead>
                <tbody className="divide-y-2 divide-white/10">
                  {students.map((s) => (
                    <Fragment key={s.id}>
                      <tr>
                        <td className="py-2.5 pr-3 font-display text-base font-bold">
                          <button
                            type="button"
                            onClick={() => setOpenId(openId === s.id ? null : s.id)}
                            aria-expanded={openId === s.id}
                            className="flex items-center gap-1 hover:text-sun"
                          >
                            {openId === s.id ? (
                              <ChevronDown className="size-4" aria-hidden />
                            ) : (
                              <ChevronRight className="size-4" aria-hidden />
                            )}
                            {s.displayName}
                          </button>
                        </td>
                        <td className="py-2.5 pr-3 text-right">{s.level}</td>
                        <td className="py-2.5 pr-3 text-right text-sun">{s.totalXp}</td>
                        <td className="py-2.5 pr-3 text-right">{s.missionsCompleted}/{MISSIONS.length}</td>
                        <td className="py-2.5 pr-3 text-right">{s.attempts}</td>
                        <td className="py-2.5 pr-3 text-right">{s.averageScore === null ? "—" : `${s.averageScore}%`}</td>
                        <td className="py-2.5 text-right text-white/70">{formatDate(s.lastActive)}</td>
                      </tr>
                      {openId === s.id && (
                        <tr>
                          <td colSpan={7}>
                            <StudentDetail id={s.id} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </GameScreen>
  );
}
