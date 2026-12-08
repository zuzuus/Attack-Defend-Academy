import type { MissionId, Team } from "@/lib/types";

/** What appears on the in-game computer screen. All names and addresses are fictional. */
export interface Scenario {
  window: string;
  from?: string;
  address?: string;
  subject?: string;
  attachment?: string;
  body: string;
  link?: string;
}

export interface Choice {
  text: string;
  correct: boolean;
  why: string;
}

export interface Question {
  scenario: Scenario;
  prompt: string;
  hint: string;
  choices: Choice[];
  explanation: string;
  /** Short takeaway shown on the Results screen */
  lesson: string;
}

const right = (text: string, why: string): Choice => ({ text, correct: true, why });
const wrong = (text: string, why: string): Choice => ({ text, correct: false, why });

/* ───────────────────────── Mission 1: Phishing Alert ───────────────────────── */

const phishingBlue: Question[] = [
  {
    scenario: {
      window: "New Email",
      from: "HR Department",
      address: "hr-team@hr-account-update.example",
      subject: "Update Your Account",
      body: "Your password will expire today! Click the link below to update it.",
      link: "hr-account-update.example/login",
    },
    prompt: "What should you do?",
    hint: "Look closely at the sender address and the link. Does anything feel rushed or strange?",
    choices: [
      right("Report the email as phishing.", "Reporting warns your security team so they can block the email for everyone."),
      wrong("Click the link to update the password.", "The link leads to a fake website that steals whatever password you type."),
      wrong("Reply and ask for confirmation.", "Replies go straight to the scammer, who will happily say it's real."),
    ],
    explanation:
      "This email uses urgency (\"expires today!\") and a web address that isn't the Academy's. Real IT teams don't ask you to update passwords through a surprise link.",
    lesson: "Urgent messages with unfamiliar links are a classic phishing sign — report them.",
  },
  {
    scenario: {
      window: "Messages",
      from: "+44 7700 900123",
      body: "ParcelPost: Your parcel is on hold. Pay a £1.99 redelivery fee within 12 hours:",
      link: "parcel-redelivery-fee.example",
    },
    prompt: "What's the safest move?",
    hint: "Were you expecting a parcel? And would a real courier text you a random payment link?",
    choices: [
      right(
        "Check your delivery in the courier app or website you already use.",
        "Going to a site you trust yourself avoids the fake link completely.",
      ),
      wrong("Pay the fee — it's only £1.99.", "The real goal is your card details, not the £1.99."),
      wrong("Tap the link just to see what it says.", "Even visiting can lead to fake payment or login pages."),
    ],
    explanation: "Small fees and short deadlines are classic \"smishing\" (SMS phishing) bait. Go to the real website yourself instead.",
    lesson: "Type website addresses yourself instead of using links in surprise messages.",
  },
  {
    scenario: {
      window: "New Email",
      from: "Prof. Taylor",
      address: "prof.taylor.office@freemail.example",
      subject: "Quick favour",
      body: "I'm in a meeting and can't talk. Please buy 4 gift cards for a student prize and send me the codes. I'll pay you back today.",
    },
    prompt: "What should you do?",
    hint: "Is this the professor's official Academy email address? Why gift cards?",
    choices: [
      right("Contact Prof. Taylor using their official Academy email or phone.", "Checking through a channel you already know reveals the scam safely."),
      wrong("Buy the gift cards — a professor asked.", "Gift cards are a favourite scam because the money can't be traced or returned."),
      wrong("Reply asking which shop to use.", "Replying tells the scammer you're interested and keeps the trick going."),
    ],
    explanation:
      "Scammers pretend to be people you respect and use personal email addresses. Always verify unusual requests through a contact you already trust.",
    lesson: "Verify unusual requests through a contact method you already trust.",
  },
  {
    scenario: {
      window: "New Email",
      from: "Accounts Team",
      address: "billing@invoices-portal.example",
      subject: "Overdue invoice #4471",
      attachment: "Invoice_4471.pdf.exe",
      body: "Your invoice is overdue. Open the attached file to avoid a late fee.",
    },
    prompt: "What should you do with the attachment?",
    hint: "Look at the very end of the attachment's file name.",
    choices: [
      right("Don't open it — report the email.", "Reporting gets the dangerous file blocked before anyone opens it."),
      wrong("Open it to check whether you owe money.", "\".pdf.exe\" is a program pretending to be a document — it could install malware."),
      wrong("Forward it to friends to ask their opinion.", "Forwarding spreads the dangerous file to more people."),
    ],
    explanation:
      "A double file ending like .pdf.exe hides a program behind a document name. Unexpected attachments are a common way to spread malware (harmful software).",
    lesson: "Unexpected attachments — especially odd file types — should be reported, not opened.",
  },
  {
    scenario: {
      window: "Oh no!",
      body: "A minute ago you typed your Academy password into a page that turned out to be fake.",
    },
    prompt: "What should you do now?",
    hint: "Attackers move fast. What would stop them using your password?",
    choices: [
      right("Change your password right away and tell IT security.", "Acting fast stops the attacker using what they stole."),
      wrong("Do nothing and hope for the best.", "Attackers often use stolen passwords within minutes."),
      wrong("Delete the email so no one finds out.", "Hiding it gives the attacker more time — reporting quickly limits the damage."),
    ],
    explanation: "Mistakes happen to everyone! A new password, turning on MFA and reporting it quickly is how defenders limit the damage.",
    lesson: "If you slip up, change your password and report it immediately — speed matters.",
  },
];

const phishingRed: Question[] = [
  {
    scenario: {
      window: "Lab Email",
      from: "HR Department",
      address: "hr-team@hr-account-update.example",
      subject: "Update Your Account",
      body: "Your password will expire today! Click the link below to update it.",
      link: "hr-account-update.example/login",
    },
    prompt: "Shady Sam made this fake email. Which trick makes people panic?",
    hint: "Think like the scammer — only to learn! What would make someone rush without thinking?",
    choices: [
      right("Urgency — \"Your password will expire today!\"", "A fake deadline rushes people so they act before they think."),
      wrong("Using the name \"HR Department\".", "Pretending to be HR builds trust, but it's the time pressure that causes panic."),
      wrong("Keeping the message short.", "Short messages are normal in real emails too — it's not the panic trigger."),
    ],
    explanation: "Attackers invent deadlines so victims skip their usual checks. Defenders beat this trick by slowing down.",
    lesson: "Fake deadlines are designed to rush you — slow down and check.",
  },
  {
    scenario: {
      window: "Lab Email",
      from: "Academy IT",
      address: "it-support@acaderny.example",
      subject: "Mailbox full",
      body: "Your mailbox is full. Log in now to keep receiving email.",
      link: "acaderny.example/login",
    },
    prompt: "Sam changed the web address slightly. What is this trick called?",
    hint: "Read the address letter by letter: a-c-a-d-e-r-n-y…",
    choices: [
      right("A look-alike address — \"rn\" looks like \"m\".", "At a glance \"acaderny\" reads as \"academy\"."),
      wrong("A secure padlock trick.", "There's no padlock here — the trick is in the spelling."),
      wrong("A friendly greeting.", "The greeting isn't the trick — the fake address is."),
    ],
    explanation: "Look-alike addresses copy a real name with tiny changes. Defenders read links slowly, letter by letter.",
    lesson: "Look-alike web addresses swap letters (rn → m, 0 → o). Read links carefully.",
  },
  {
    scenario: {
      window: "Lab Email",
      from: "Head of Security",
      address: "security.director@academy-audit.example",
      subject: "Confidential audit",
      body: "I need everyone's login details by 5pm for an urgent audit. Do not discuss this with anyone.",
    },
    prompt: "Which trick makes people obey without asking questions?",
    hint: "Who is the email pretending to come from?",
    choices: [
      right("Pretending to be someone in charge.", "People tend to follow a boss's instructions without checking."),
      wrong("Using a long subject line.", "The subject is short — the trick is the fake authority."),
      wrong("Sending it in the afternoon.", "Timing can help, but the main trick is pretending to be the boss."),
    ],
    explanation: "Scammers pose as managers, IT staff or even police. Remember: real security teams never ask for your password.",
    lesson: "No real security team will ever ask for your password.",
  },
  {
    scenario: {
      window: "Social Feed",
      from: "@student_jo",
      body: "So excited for the Robotics Club trip tomorrow! 🚀 #AcademyLife",
    },
    prompt: "Sam reads public posts like this one. How does it help him?",
    hint: "What could Sam write to Jo that would feel believable?",
    choices: [
      right("He can write a convincing fake message about the trip.", "Personal details make a fake message feel real — this is called spear phishing."),
      wrong("It tells him Jo's password.", "Posts don't show passwords — but they give scammers useful material."),
      wrong("It doesn't help him at all.", "Public details make scams much more convincing."),
    ],
    explanation: "Targeted phishing uses things you've shared online. Defenders keep profiles private and think before posting.",
    lesson: "Details you share publicly can be used to make scams more convincing.",
  },
  {
    scenario: {
      window: "Lab Report",
      body: "Result: one student reported Sam's email after 2 minutes. The link was blocked for everyone.",
    },
    prompt: "Why did one report stop the whole fake campaign?",
    hint: "What can the security team do once they know about a bad link?",
    choices: [
      right("Security could block the link for everyone at once.", "One report protects every inbox in the Academy."),
      wrong("Reports switch off the scammer's computer.", "Reports don't hack back — they let defenders block and warn."),
      wrong("It was just luck.", "Not luck — fast reporting is one of the strongest defences."),
    ],
    explanation: "Attackers send to many people hoping a few fall for it. One quick report protects everyone.",
    lesson: "One quick report can protect the whole organisation.",
  },
];

/* ───────────────────────── Mission 2: Account Takeover ───────────────────────── */

const accountBlue: Question[] = [
  {
    scenario: {
      window: "Login Alert",
      from: "Academy Account",
      body: "New sign-in from an unknown device at 3:12 AM, in a country you've never visited. Wasn't you?",
    },
    prompt: "This wasn't you. What should you do first?",
    hint: "Think about locking the door AND changing the key.",
    choices: [
      right("Change your password, sign out all devices and turn on MFA.", "This kicks the intruder out and stops them getting back in."),
      wrong("Ignore it — it's probably a glitch.", "A real intruder may already be reading your files."),
      wrong("Post about it on social media.", "That doesn't secure your account and might alert the attacker."),
    ],
    explanation: "An unknown login means someone may have your password. Change it, sign out other sessions and add MFA.",
    lesson: "Unrecognised login? Change the password, sign out other sessions and enable MFA.",
  },
  {
    scenario: { window: "Create Password", body: "Choose a new password for your Academy account." },
    prompt: "Which password is strongest?",
    hint: "Length beats clever symbols.",
    choices: [
      right("Purple-Tiger-Bakes-42-Pies", "A long passphrase of random words is hard to guess and easy to remember."),
      wrong("P@ssw0rd!", "Swapping letters for symbols is a well-known trick that guessing tools try first."),
      wrong("Student2026", "Short and predictable — names and years are guessed quickly."),
    ],
    explanation: "Long passphrases made of random words are much harder to crack than short passwords with a few symbols.",
    lesson: "Long passphrases beat short, complex-looking passwords.",
  },
  {
    scenario: { window: "Authenticator", body: "Approve sign-in to Academy Portal? (5th request in 2 minutes)" },
    prompt: "You didn't try to log in. What now?",
    hint: "Who is causing these prompts if it isn't you?",
    choices: [
      right("Deny it, then change your password and report it.", "Repeated prompts mean someone already has your password."),
      wrong("Approve it to make the alerts stop.", "That lets the attacker straight in."),
      wrong("Turn off MFA so it stops bothering you.", "Then your password alone is enough for the attacker."),
    ],
    explanation: "Attackers spam MFA prompts hoping you'll tap Approve out of annoyance. Never approve a prompt you didn't start.",
    lesson: "Never approve an MFA prompt you didn't start.",
  },
];

const accountRed: Question[] = [
  {
    scenario: { window: "Training Lab", body: "Shady Sam has a list of emails and passwords leaked from an old gaming website." },
    prompt: "Why might these passwords open Academy accounts too?",
    hint: "Do people use different passwords everywhere?",
    choices: [
      right("Many people reuse the same password on lots of sites.", "One leak can unlock every account that shares that password."),
      wrong("All websites share one password database.", "They don't — reuse is what makes the leak dangerous."),
      wrong("Leaked passwords never work.", "They often do — whenever people reuse them."),
    ],
    explanation: "Trying leaked passwords on other sites is called credential stuffing. Unique passwords make it useless.",
    lesson: "Use a different password for every account — a password manager helps.",
  },
  {
    scenario: { window: "Training Lab", body: "Sam's guessing list starts with: 123456, password, qwerty, academy2026…" },
    prompt: "Why does he try these first?",
    hint: "Think about which passwords lots of people pick.",
    choices: [
      right("They're the most commonly used passwords.", "Common passwords are guessed in seconds."),
      wrong("They're the longest passwords.", "They're actually very short — that's why they're weak."),
      wrong("They're completely random.", "They're the opposite of random — very predictable."),
    ],
    explanation: "Attackers start with the most popular passwords because many accounts still use them.",
    lesson: "Avoid common or predictable passwords — they're always guessed first.",
  },
  {
    scenario: { window: "Training Lab", body: "Sam has Jo's correct password, but the login now asks for a code from Jo's phone." },
    prompt: "What has stopped Sam?",
    hint: "It's a second check after the password.",
    choices: [
      right("Multi-factor authentication (MFA).", "MFA asks for something only Jo has — her phone."),
      wrong("A strong password.", "Sam already had the password — MFA is the extra lock."),
      wrong("The firewall.", "Firewalls filter network traffic; this is the login's second check."),
    ],
    explanation: "With MFA, a stolen password alone isn't enough. That's why defenders turn it on everywhere.",
    lesson: "MFA means a stolen password alone isn't enough.",
  },
];

/* ───────────────────────── Mission 3: Network Intrusion ───────────────────────── */

const networkBlue: Question[] = [
  {
    scenario: {
      window: "Wi-Fi Networks",
      body: "Available at the café: \"CafeBrew_Guest\" (password on your receipt) and \"Free_Fast_WiFi_CafeBrew\" (open, no password).",
    },
    prompt: "You need to check your Academy email. What's safest?",
    hint: "Anyone can name a hotspot anything they like.",
    choices: [
      right("Use your phone's hotspot or the official café network.", "Known networks are far less likely to be run by an attacker."),
      wrong("Join the open \"Free_Fast\" network.", "Tempting open networks may be fake \"evil twin\" hotspots run by attackers."),
      wrong("Join whichever has the strongest signal.", "A fake hotspot can easily have the strongest signal."),
    ],
    explanation: "Attackers create fake hotspots with tempting names to spy on traffic. Stick to networks you know.",
    lesson: "Be wary of open Wi-Fi; prefer known networks or your own hotspot.",
  },
  {
    scenario: { window: "Found Item", body: "You find a USB stick labelled \"EXAM ANSWERS\" in the car park." },
    prompt: "What should you do?",
    hint: "Why would something so tempting be lying around?",
    choices: [
      right("Hand it to IT security without plugging it in.", "IT can check it safely without risking the network."),
      wrong("Plug it in to find the owner.", "Unknown USB sticks can carry malware that runs when connected."),
      wrong("Plug it into a library computer instead.", "That just infects a shared computer."),
    ],
    explanation: "Dropping infected USB sticks is a real trick. Curiosity is exactly what attackers are counting on.",
    lesson: "Never plug in unknown USB devices.",
  },
  {
    scenario: { window: "System Update", body: "Important security update available. Restart required (about 10 minutes)." },
    prompt: "What should you do?",
    hint: "What do security updates actually fix?",
    choices: [
      right("Save your work and install it soon.", "Updates patch known security holes attackers look for."),
      wrong("Click \"Remind me never\".", "Unpatched devices are an easy target."),
      wrong("Only update if the computer feels slow.", "Security updates matter even when everything seems fine."),
    ],
    explanation: "Once a weakness is public, attackers scan for devices that haven't updated. Updating closes the door.",
    lesson: "Install security updates promptly.",
  },
];

const networkRed: Question[] = [
  {
    scenario: { window: "Training Lab", body: "Sam sets up a hotspot called \"CafeBrew_Free\" right next to the real café Wi-Fi." },
    prompt: "Why do people connect to Sam's hotspot?",
    hint: "What does the name remind people of?",
    choices: [
      right("The name looks familiar and trustworthy.", "People see the café's name and assume it's official."),
      wrong("Because it's encrypted.", "It's open — the trick is the familiar name."),
      wrong("Because it has a password.", "It doesn't need one — the name does the convincing."),
    ],
    explanation: "This is an \"evil twin\" hotspot. Defenders check the official network name with staff.",
    lesson: "Fake hotspots copy familiar names — check the official network name.",
  },
  {
    scenario: { window: "Training Lab", body: "Sam's lab tool lists devices that haven't installed last year's security updates." },
    prompt: "Why does Sam look for out-of-date devices?",
    hint: "What happens after a weakness is announced publicly?",
    choices: [
      right("Their weaknesses are already publicly known.", "Known holes are easy to target on devices that never patched them."),
      wrong("They have newer software.", "It's the opposite — they're missing fixes."),
      wrong("They're faster to connect to.", "Speed isn't the point — the missing fixes are."),
    ],
    explanation: "Updates close known holes. Devices that skip them stay open to attacks everyone knows about.",
    lesson: "Updates close known holes that attackers search for.",
  },
  {
    scenario: { window: "Training Lab", body: "Sam leaves USB sticks labelled \"Salaries 2026\" around the lab." },
    prompt: "Which feeling is Sam relying on?",
    hint: "Who could resist peeking at everyone's salaries?",
    choices: [
      right("Curiosity.", "A juicy label makes people want to see what's inside."),
      wrong("Fear of a deadline.", "That's urgency — this trick relies on curiosity."),
      wrong("Trust in the IT team.", "The label is designed to tempt, not to look official."),
    ],
    explanation: "Baiting uses curiosity. Defenders hand found devices to IT instead of plugging them in.",
    lesson: "Tempting found USB sticks are a trap — hand them in.",
  },
];

/* ───────────────────────── Mission 4: Data Protection ───────────────────────── */

const dataBlue: Question[] = [
  {
    scenario: {
      window: "File Share",
      attachment: "Student_Grades.xlsx",
      body: "Share this file with your colleague. Options: \"Anyone with the link\" or \"Only specific people\".",
    },
    prompt: "How should you share the grades file?",
    hint: "Who else could end up with that link?",
    choices: [
      right("Share it only with that colleague, using the approved system.", "Only the right person can open it."),
      wrong("Use \"Anyone with the link\" — it's quicker.", "Links get forwarded and leaked; anyone could open the grades."),
      wrong("Email it to their personal account.", "Personal accounts are outside the Academy's protection."),
    ],
    explanation: "Sensitive data should only reach the people who need it, through approved tools.",
    lesson: "Share sensitive files only with specific people via approved tools.",
  },
  {
    scenario: { window: "Library", body: "You're working on research data and want to grab a coffee for five minutes." },
    prompt: "What should you do before you go?",
    hint: "Five minutes is a long time for a nosy passer-by.",
    choices: [
      right("Lock your screen (Windows + L) before you leave.", "Locking takes one second and keeps your data private."),
      wrong("Leave it — it's only five minutes.", "Five minutes is plenty for someone to copy or change data."),
      wrong("Turn the screen brightness down.", "Anyone can turn it back up."),
    ],
    explanation: "An unlocked computer is an open door. Locking your screen is the easiest protection there is.",
    lesson: "Always lock your screen when you step away.",
  },
  {
    scenario: { window: "Old Laptop", body: "Your old laptop still has student records on it. It's time to get rid of it." },
    prompt: "What's the right way to dispose of it?",
    hint: "Does \"delete\" really remove files forever?",
    choices: [
      right("Give it to IT to securely wipe or destroy.", "Secure wiping makes the data unrecoverable."),
      wrong("Delete the files and put it in the bin.", "Deleted files can often be recovered."),
      wrong("Sell it online as it is.", "The buyer would get all the data."),
    ],
    explanation: "Deleting a file usually just hides it. Devices with sensitive data need secure wiping.",
    lesson: "Deleting isn't enough — old devices need secure wiping.",
  },
];

const dataRed: Question[] = [
  {
    scenario: { window: "Training Lab", body: "On the train, Sam sits behind someone typing their login on a laptop." },
    prompt: "What is Sam doing?",
    hint: "He isn't using any technology at all.",
    choices: [
      right("Shoulder surfing — watching the screen and keyboard.", "Simply looking can reveal passwords and private data."),
      wrong("Hacking the train Wi-Fi.", "No hacking needed — he's just watching."),
      wrong("Phishing.", "Phishing uses fake messages — this is looking over a shoulder."),
    ],
    explanation: "Shoulder surfing is low-tech but effective. Defenders shield screens and use privacy filters in public.",
    lesson: "Shield your screen in public — privacy filters help.",
  },
  {
    scenario: { window: "Training Lab", body: "Sam searches the recycling bins behind the admin office." },
    prompt: "What is Sam hoping to find?",
    hint: "What do offices throw away?",
    choices: [
      right("Printed documents with personal details.", "Unshredded paper can reveal names, IDs and more."),
      wrong("Old coffee cups.", "Funny, but he's after paper with information on it."),
      wrong("Spare laptops.", "Possible, but paperwork is the usual prize."),
    ],
    explanation: "\"Dumpster diving\" finds information people forgot to destroy. Defenders shred sensitive paper.",
    lesson: "Shred printed documents that contain personal information.",
  },
  {
    scenario: { window: "Training Lab", body: "In the lab, Sam's pretend ransomware locks the files and demands payment." },
    prompt: "Which defence lets the victim recover without paying?",
    hint: "What if there was another copy of the files somewhere safe?",
    choices: [
      right("Separate backups of important files.", "Backups let you restore files without paying anything."),
      wrong("Paying quickly.", "Paying funds criminals and doesn't guarantee the files come back."),
      wrong("Restarting the computer.", "Ransomware doesn't go away with a restart."),
    ],
    explanation: "Ransomware locks files to force a payment. Backups kept somewhere separate take away that power.",
    lesson: "Keep backups somewhere separate so ransomware can't hold you hostage.",
  },
];

export const QUESTIONS: Record<MissionId, Record<Team, Question[]>> = {
  phishing: { blue: phishingBlue, red: phishingRed },
  "account-takeover": { blue: accountBlue, red: accountRed },
  "network-intrusion": { blue: networkBlue, red: networkRed },
  "data-protection": { blue: dataBlue, red: dataRed },
};
