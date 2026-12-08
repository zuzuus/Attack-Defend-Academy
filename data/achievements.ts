import { Crown, Flag, Search, Shield, Swords, type LucideIcon } from "lucide-react";
import type { Progress } from "@/lib/progress";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
  check: (p: Progress) => boolean;
}

const completed = (p: Progress) => Object.keys(p.missions).length;

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-mission",
    name: "First Mission",
    description: "Complete your first mission.",
    icon: Flag,
    color: "#FFCB70",
    check: (p) => completed(p) >= 1,
  },
  {
    id: "phishing-detective",
    name: "Phishing Detective",
    description: "Complete Phishing Alert.",
    icon: Search,
    color: "#F28EAE",
    check: (p) => !!p.missions.phishing,
  },
  {
    id: "cyber-guardian",
    name: "Cyber Guardian",
    description: "Complete three missions.",
    icon: Shield,
    color: "#647DD9",
    check: (p) => completed(p) >= 3,
  },
  {
    id: "security-expert",
    name: "Security Expert",
    description: "Get a perfect score on a mission.",
    icon: Crown,
    color: "#6CCB8F",
    check: (p) => p.perfectRuns >= 1,
  },
  {
    id: "double-agent",
    name: "Double Agent",
    description: "Finish a mission as both Red and Blue Team.",
    icon: Swords,
    color: "#D63A52",
    check: (p) => Object.values(p.missions).some((m) => (m?.teams.length ?? 0) >= 2),
  },
];
