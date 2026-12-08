import type { MissionId } from "@/lib/types";
import type { SpriteName } from "./sprites";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export interface Mission {
  id: MissionId;
  number: number;
  name: string;
  difficulty: Difficulty;
  topic: string;
  description: string;
  sprite: SpriteName;
  /** Tile background colour behind the illustration */
  tint: string;
  location: string;
  featured?: boolean;
}

export const MISSIONS: Mission[] = [
  {
    id: "phishing",
    number: 1,
    name: "Phishing Alert",
    difficulty: "Beginner",
    topic: "Phishing emails and suspicious links",
    description:
      "Strange emails are flooding the Academy inbox! Learn to spot fake senders, sneaky links and urgent tricks before anyone hands over their password.",
    sprite: "laptopMail",
    tint: "#FFCB70",
    location: "Academy Mail Room",
    featured: true,
  },
  {
    id: "account-takeover",
    number: 2,
    name: "Account Takeover",
    difficulty: "Intermediate",
    topic: "Account security and suspicious logins",
    description:
      "Someone is trying to sneak into student accounts. Discover how stolen passwords are misused and which defences — like strong passphrases and MFA — stop them.",
    sprite: "hackerLock",
    tint: "#F28EAE",
    location: "Login Tower",
  },
  {
    id: "network-intrusion",
    number: 3,
    name: "Network Intrusion",
    difficulty: "Intermediate",
    topic: "Network threats and suspicious activity",
    description:
      "Odd signals are buzzing through the campus network. Investigate fake Wi-Fi, mystery USB sticks and alarm bells from the firewall.",
    sprite: "networkShield",
    tint: "#647DD9",
    location: "Network Control Room",
  },
  {
    id: "data-protection",
    number: 4,
    name: "Data Protection",
    difficulty: "Advanced",
    topic: "Protecting sensitive information",
    description:
      "The Academy vault holds grades, research and personal records. Keep sensitive data locked, shared safely and disposed of properly.",
    sprite: "serverLock",
    tint: "#6CCB8F",
    location: "Data Vault",
  },
];

export function getMission(id: MissionId | null | undefined) {
  return MISSIONS.find((m) => m.id === id);
}

export const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  Beginner: "bg-mint text-ink",
  Intermediate: "bg-sun text-ink",
  Advanced: "bg-rose text-ink",
};
