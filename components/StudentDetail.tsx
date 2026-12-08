"use client";

import { useEffect, useState } from "react";
import { getMission } from "@/data/missions";
import { StarRow } from "./MissionCard";

interface Detail {
  missions: {
    missionId: string;
    name: string;
    attempts: number;
    bestStars: number;
    bestScoreBlue: number | null;
    bestScoreRed: number | null;
  }[];
  recent: { id: string; missionId: string; team: "red" | "blue"; correct: number; total: number; xpEarned: number; createdAt: string }[];
}

const pct = (n: number | null) => (n === null ? "—" : `${n}%`);

/** Expanded row on the teacher dashboard: one student's missions and recent runs. */
export default function StudentDetail({ id }: { id: string }) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/teacher/students/${id}`, { cache: "no-store" })
      .then(async (res) => {
        const body = await res.json().catch(() => null);
        if (cancelled) return;
        if (!res.ok || !body?.success) throw new Error(body?.error ?? `HTTP ${res.status}`);
        setDetail(body.data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load");
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) return <p role="alert" className="py-3 text-wrong">Could not load this student: {error}</p>;
  if (!detail) return <p role="status" className="py-3 text-white/70">Loading...</p>;

  return (
    <div className="grid gap-4 py-3 md:grid-cols-2">
      <div className="rounded-md border-[3px] border-[#1d1b44] bg-navy-light p-3">
        <h3 className="font-display text-base font-bold text-lavender">Best per mission</h3>
        <table className="mt-2 w-full text-sm">
          <thead className="text-white/60">
            <tr>
              <th className="py-1 text-left font-normal">Mission</th>
              <th className="py-1 font-normal">Stars</th>
              <th className="py-1 text-right font-normal">Blue</th>
              <th className="py-1 text-right font-normal">Red</th>
            </tr>
          </thead>
          <tbody>
            {detail.missions.map((m) => (
              <tr key={m.missionId}>
                <td className="py-1 font-display font-bold">{m.name}</td>
                <td className="py-1">
                  <div className="flex justify-center">
                    <StarRow stars={m.bestStars} />
                  </div>
                </td>
                <td className="py-1 text-right">{pct(m.bestScoreBlue)}</td>
                <td className="py-1 text-right">{pct(m.bestScoreRed)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="rounded-md border-[3px] border-[#1d1b44] bg-navy-light p-3">
        <h3 className="font-display text-base font-bold text-lavender">Recent runs</h3>
        {detail.recent.length === 0 ? (
          <p className="mt-2 text-white/70">No runs yet.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {detail.recent.map((a) => (
              <li key={a.id} className="flex items-center gap-2">
                <span className={`rounded px-1 font-display text-xs font-bold ${a.team === "red" ? "bg-red-team" : "bg-blue-team"}`}>
                  {a.team === "red" ? "Red" : "Blue"}
                </span>
                <span className="flex-1">{getMission(a.missionId as never)?.name ?? a.missionId}</span>
                <span>
                  {a.correct}/{a.total}
                </span>
                <span className="w-24 text-right text-white/60">
                  {new Date(a.createdAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
