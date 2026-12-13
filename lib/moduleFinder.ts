/**
 * Scoring for the SAP module finder quiz (/sap-module-finder).
 * Pure functions so the logic can be read and tuned in one place.
 *
 * Score per track = love rating × 2 (2–10) + background bonus + work-area bonus (max 16).
 * Level 3 ("How you learn best") answers live in `answers.learn` and never affect rank() or pct.
 */

export type TrackId = "sap-fico" | "sap-mm" | "sap-sd" | "sap-ewm" | "sap-abap" | "sap-basis";

export const TRACKS: Record<TrackId, { name: string; short: string; what: string; href: string }> = {
  "sap-fico": { name: "SAP FICO", short: "FICO", what: "finance and costing: ledgers, GST, payables, receivables, month-end close", href: "/courses/sap-fico" },
  "sap-mm": { name: "SAP MM", short: "MM", what: "buying and stock: vendors, purchase orders, inventory, invoice checks", href: "/courses/sap-mm" },
  "sap-sd": { name: "SAP SD", short: "SD", what: "selling: customer orders, pricing, deliveries and billing", href: "/courses/sap-sd" },
  "sap-ewm": { name: "SAP EWM", short: "EWM", what: "warehouses: putaway, picking, packing and shipping", href: "/courses/sap-ewm" },
  "sap-abap": { name: "SAP ABAP", short: "ABAP", what: "programming inside SAP: reports, forms and interfaces", href: "/courses/sap-abap" },
  "sap-basis": { name: "SAP BASIS", short: "BASIS", what: "running the SAP system itself: installs, users, security, performance", href: "/courses/sap-basis" },
};

/** Playful result personas, one per track. */
export const PERSONAS: Record<TrackId, { title: string; line: string }> = {
  "sap-fico": { title: "The Money Mind", line: "You make the numbers add up and tell the story behind them." },
  "sap-mm": { title: "The Deal Maker", line: "You find the right supplier, at the right price, at the right time." },
  "sap-sd": { title: "The Customer Champion", line: "You turn an order into a delivered, billed and happy customer." },
  "sap-ewm": { title: "The Flow Master", line: "You keep goods moving: in the door, onto the shelf, out on the truck." },
  "sap-abap": { title: "The Builder", line: "When SAP can’t do it out of the box, you write the code that can." },
  "sap-basis": { title: "The System Guardian", line: "You keep the whole SAP system fast, safe and switched on." },
};

export const TRACK_IDS = Object.keys(TRACKS) as TrackId[];

export type Option = { id: string; label: string; hint?: string };

export const STAGES: Option[] = [
  { id: "student", label: "Final-year student", hint: "Graduating soon" },
  { id: "fresher", label: "Recent graduate", hint: "Looking for my first job" },
  { id: "working", label: "Working professional", hint: "Want to grow or switch" },
  { id: "break", label: "Returning after a break", hint: "Ready to restart my career" },
];

export const BACKGROUNDS: Option[] = [
  { id: "commerce", label: "B.Com / BBA / BMS" },
  { id: "finance", label: "M.Com / MBA / CA / CMA" },
  { id: "engineering", label: "Engineering (mech, production, civil…)" },
  { id: "it", label: "Computer science / IT / BCA / MCA" },
  { id: "other", label: "Science, arts or something else" },
];

export const YEARS: Option[] = [
  { id: "0", label: "None yet" },
  { id: "1", label: "Less than 2 years" },
  { id: "3", label: "2 to 5 years" },
  { id: "6", label: "More than 5 years" },
];

export const FIELDS: Option[] = [
  { id: "finance", label: "Accounts, finance or audit" },
  { id: "purchase", label: "Purchase, stores or supply chain" },
  { id: "sales", label: "Sales, customer service or billing" },
  { id: "warehouse", label: "Warehouse, logistics or dispatch" },
  { id: "it", label: "IT, software or support" },
  { id: "none", label: "Something else / not yet" },
];

/** The six "how much do you love this?" cards, one per track. */
export const LOVES: { track: TrackId; text: string }[] = [
  { track: "sap-fico", text: "Balancing the books: ledgers, GST, profit and loss" },
  { track: "sap-mm", text: "Buying smart: comparing suppliers and keeping stock right" },
  { track: "sap-sd", text: "Working with customers: orders, pricing and invoices" },
  { track: "sap-ewm", text: "Seeing how goods move: warehouses, trucks and shelves" },
  { track: "sap-abap", text: "Writing code and building things that work" },
  { track: "sap-basis", text: "Setting up systems, servers and keeping them secure" },
];

export const BACKGROUND_BONUS: Record<string, Partial<Record<TrackId, number>>> = {
  commerce: { "sap-fico": 3, "sap-mm": 1.5, "sap-sd": 1.5 },
  finance: { "sap-fico": 3, "sap-sd": 1, "sap-mm": 1 },
  engineering: { "sap-ewm": 2.5, "sap-mm": 2, "sap-basis": 1 },
  it: { "sap-abap": 3, "sap-basis": 2 },
  other: {},
};

export const FIELD_BONUS: Record<string, Partial<Record<TrackId, number>>> = {
  finance: { "sap-fico": 3 },
  purchase: { "sap-mm": 3 },
  sales: { "sap-sd": 3 },
  warehouse: { "sap-ewm": 3 },
  it: { "sap-abap": 1.5, "sap-basis": 1.5 },
  none: {},
};

/** Level 3 answers: question id to option id. Not used by rank(); feeds only the learning-fit card. */
export type Learn = Partial<Record<LearnId, string>>;

export type Answers = {
  stage: string;
  background: string;
  years: string;
  /** "" until picked (only asked when years !== "0"). */
  field: string;
  loves: Partial<Record<TrackId, number>>;
  learn: Learn;
};

export type Ranked = { track: TrackId; score: number; pct: number }[];

/** live = true scores unrated cards as 0, for the in-quiz radar. */
export function rank(a: Answers, live = false): Ranked {
  const worked = a.years !== "0";
  return TRACK_IDS.map((track) => {
    const love = a.loves[track] ?? (live ? 0 : 3);
    const score =
      love * 2 + (BACKGROUND_BONUS[a.background]?.[track] ?? 0) + (worked ? FIELD_BONUS[a.field]?.[track] ?? 0 : 0);
    return { track, score, pct: Math.min(98, Math.round((score / 16) * 100)) };
  }).sort((x, y) => y.score - x.score);
}

/** Maps years of experience to the lead form's experience level. */
export function experienceLevel(years: string): "beginner" | "intermediate" | "advanced" {
  if (years === "6") return "advanced";
  if (years === "3") return "intermediate";
  return "beginner";
}

const BACKGROUND_EDGE: Record<string, string> = {
  commerce: "you already know the accounting and business logic behind it",
  finance: "you already speak the language of ledgers, costs and reports",
  engineering: "you already understand materials, plants and how processes flow",
  it: "you already think in systems, data and code",
  other: "you bring a fresh way of looking at business problems",
};

const FIELD_PHRASE: Record<string, string> = {
  finance: "accounts and finance",
  purchase: "purchase and supply chain",
  sales: "sales and billing",
  warehouse: "warehouse and logistics",
  it: "IT and software",
  none: "your field",
};

/** Plain-language reasons for the top pick, built only from the visitor's answers. */
export function reasons(a: Answers, top: TrackId): string[] {
  const out: string[] = [];
  const love = a.loves[top] ?? 3;
  const loveText = LOVES.find((l) => l.track === top)!.text.split(":")[0].toLowerCase();
  if (love >= 4) out.push(`You rated “${loveText}” ${love} out of 5. That is the heart of ${TRACKS[top].short} work.`);
  if (BACKGROUND_BONUS[a.background]?.[top]) {
    const bg = BACKGROUNDS.find((b) => b.id === a.background)!.label;
    out.push(`Your ${bg} background gives you a head start: ${BACKGROUND_EDGE[a.background]}.`);
  }
  if (a.years !== "0" && FIELD_BONUS[a.field]?.[top]) {
    out.push(`Your experience in ${FIELD_PHRASE[a.field]} carries straight over. SAP is the system that runs that work.`);
  }
  if (a.stage === "student" || a.stage === "fresher")
    out.push("Starting SAP early gives you a practical skill to show in interviews.");
  if (out.length === 0) out.push(`Your answers lean towards ${TRACKS[top].what}.`);
  return out.slice(0, 3);
}

/* ---------- Level 3: how you learn best ---------- */
/*
 * Copy is taken verbatim from the Level 3 spec (nudge-questions.md). Every result line names the
 * verified fact it rests on in a `Fact:` comment, so future edits stay checkable. No fees, salaries,
 * placement rates, ratings, counts, comparisons or urgency.
 */

export type LearnId = "style" | "proof" | "matters";

export const LEARN: { id: LearnId; title: string; sub: string; options: Option[] }[] = [
  {
    id: "style",
    title: "How do you learn something new best?",
    sub: "Think about the last thing you actually got good at.",
    options: [
      { id: "doing", label: "By doing it myself", hint: "Give me a real problem to crack" },
      { id: "asking", label: "With someone I can ask", hint: "I learn faster when I can ask “why?”" },
      { id: "structure", label: "Step by step, with a plan", hint: "Clear modules, clear order" },
      { id: "recorded", label: "On my own, with recorded videos", hint: "Pause, rewind, my own pace" },
    ],
  },
  {
    id: "proof",
    title: "An interviewer says: “Tell me about something you’ve done in SAP.” What would you want to talk about?",
    sub: "Worth thinking about before you pick any course.",
    options: [
      { id: "project", label: "A full project, start to finish", hint: "“I took it from requirement to sign-off”" },
      { id: "client", label: "A messy client problem I sorted out", hint: "“The requirement was unclear, so I...”" },
      { id: "team", label: "How I worked in a project team", hint: "Sprints, Jira, deadlines" },
      { id: "freeze", label: "Honestly, I’d freeze", hint: "I’ve never done anything in SAP" },
    ],
  },
  {
    id: "matters",
    title: "When you pick an SAP course, what matters most to you?",
    sub: "Pick the one you’d hold any course to.",
    options: [
      { id: "straight", label: "Straight talk about what I’ll get", hint: "No big promises" },
      { id: "mentor", label: "Someone who actually knows my name", hint: "Not just a face in a batch" },
      { id: "practice", label: "Real-world practice", hint: "Problems, not just slides" },
      { id: "fee", label: "The lowest fee", hint: "Budget matters" },
    ],
  },
];

/** Shown after a `proof` pick (never before, so it can't steer the choice). Generic, names no one. */
export const PROOF_NOTE = "Watching demos doesn’t give you an answer to this question. Building something does.";

/** Capstone line per track. Fact: each track's capstone. FICO stays generic until the owner verifies detail. */
const CAPSTONE: Record<TrackId, string> = {
  "sap-mm":
    "Your MM capstone is a full procure-to-pay live client simulation, with Jira sprints and stakeholder sign-off. That’s a story with a beginning, a middle and a sign-off.",
  "sap-sd":
    "Your SD capstone is an order-to-cash simulation that ends with a client demo. You’d be describing something you actually presented.",
  "sap-ewm":
    "Your EWM capstone runs warehouse operations from inbound to outbound and has you resolve an exception along the way.",
  "sap-basis":
    "Your BASIS capstone is a system health-check that ends with an incident report, the kind of document you can walk an interviewer through.",
  "sap-abap": "Your ABAP capstone has you build and debug a custom report and a BAdI. That’s real code you wrote and fixed.",
  // Fact: generic only. No FICO-specific capstone detail is verified.
  "sap-fico":
    "Your FICO track ends in a capstone built around a client issue added partway through, so you’d have a real problem you solved.",
};

type Fit = { said: string; line: string; facts: string[] };

function fitLine(q: LearnId, opt: string, top: TrackId): Omit<Fit, "said"> | { straight: string } | null {
  const short = TRACKS[top].short;
  if (q === "matters") {
    // Fact: course certificate, not official SAP certification; no one can guarantee placement.
    if (opt === "straight")
      return {
        line: "Here it is. The 42X certificate is a course certificate, not an official SAP certification, and no one can honestly guarantee you a placement. What we can show you is the syllabus, the mentors and the capstone.",
        facts: ["honesty"],
      };
    // Fact: 1-on-1 mentorship in every track; free first 1-on-1 career session, no obligation.
    if (opt === "mentor")
      return {
        line: "Every 42X track includes 1-on-1 mentorship, and it starts with a free first career session. No obligation.",
        facts: ["mentor"],
      };
    // Fact: Consultant Lab; capstone; EWM-only 3 months of SAP system access.
    if (opt === "practice")
      return {
        line:
          `Your ${short} track has a Consultant Lab on real requirements and ends in a capstone built around a client issue added partway through.` +
          (top === "sap-ewm" ? " EWM also includes 3 months of SAP system access." : ""),
        facts: ["capstone", "lab"],
      };
    // Fact: free first one-on-one career session, no obligation. No fee figure, discount, EMI or "affordable".
    if (opt === "fee")
      return {
        straight:
          "Budget matters, fair enough. We don’t list fees in this quiz. Ask in the free first career session and you’ll get a straight number, with no obligation to join.",
      };
  }
  if (q === "proof") {
    if (opt === "project") return { line: CAPSTONE[top], facts: ["capstone"] };
    // Fact: Consultant Lab.
    if (opt === "client")
      return {
        line: "Every 42X track has a Consultant Lab: analyse a business requirements document, challenge what’s unclear, and write the specification.",
        facts: ["lab"],
      };
    // Fact: Project Delivery & Jira module.
    if (opt === "team")
      return {
        line: "Every track has a Project Delivery & Jira module: SAP Activate phases, user stories, sprints, RAID logs and cutover.",
        facts: ["jira"],
      };
    // Fact: no prior SAP experience needed; capstone; professional skills (communication, problem solving).
    if (opt === "freeze")
      return {
        line: "That’s an honest answer. No prior SAP experience is needed at 42X, and every track ends in a capstone you can talk through. Communication and problem solving are taught as skills too.",
        facts: ["noPrior"],
      };
  }
  if (q === "style") {
    // Fact: capstone with injected client issue; Consultant Lab.
    if (opt === "doing")
      return {
        line: "Every 42X track ends in a capstone built around a real client issue, and the Consultant Lab has you analyse a requirements document and write the spec yourself.",
        facts: ["capstone", "lab"],
      };
    // Fact: live online + classroom; 1-on-1 mentorship in every track.
    if (opt === "asking")
      return {
        line: "Classes are live, so you can ask in the moment, and every track has 1-on-1 mentorship for the questions you didn’t want to ask in front of everyone.",
        facts: ["live", "mentor"],
      };
    // Fact: every track includes Consultant Lab + Project Delivery & Jira; ends in capstone.
    if (opt === "structure")
      return {
        line: `Every track has the same backbone: the ${short} module, a Consultant Lab, a Project Delivery & Jira module, then the capstone.`,
        facts: ["backbone"],
      };
    // Fact: live online + classroom; weekday and weekend batches. Do not claim recordings exist.
    if (opt === "recorded")
      return {
        straight:
          "You prefer recorded, self-paced videos. Straight answer: 42X teaches in live classes (online or in Pune), not as a video library. If recorded-only is a must, that’s a fair call. If you’re open to live, weekday and weekend batches are built to fit around college or a job.",
      };
  }
  return null;
}

/** Fixed "Straight talk" line. Fact: course certificate ≠ official SAP certification; no course can guarantee placement. */
export const CERT_STRAIGHT =
  "The 42X certificate is a course certificate, not an official SAP certification. And no course can honestly guarantee placement.";

/** Shown when Level 3 was skipped. Fact: 1-on-1 mentorship + capstone in every track; live online or J.M. Road, same syllabus. */
export const LEARN_FALLBACK = [
  "Every track has 1-on-1 mentorship and ends in a capstone built around a real client issue.",
  "Live online from anywhere or in the classroom on J.M. Road, Pune: same syllabus, mentors and capstone.",
];

/**
 * Builds the "Why 42X fits how you learn" card from the player's own Level 3 picks.
 * Priority: matters, proof, style (max 3 fit lines); a line resting on a fact already shown is dropped.
 * Honest notes (recorded, fee) always go to `straight`, at the same size as fit lines.
 */
export function learnFit(l: Learn, top: TrackId): { fits: { said: string; line: string }[]; straight: string[]; noFit?: string } {
  const fits: { said: string; line: string }[] = [];
  const straight: string[] = [];
  const used = new Set<string>();
  for (const q of ["matters", "proof", "style"] as LearnId[]) {
    const opt = l[q];
    if (!opt) continue;
    const r = fitLine(q, opt, top);
    if (!r) continue;
    if ("straight" in r) {
      straight.push(r.straight);
      continue;
    }
    if (r.facts.some((f) => used.has(f)) || fits.length >= 3) continue;
    r.facts.forEach((f) => used.add(f));
    const said = LEARN.find((x) => x.id === q)!.options.find((o) => o.id === opt)!.label;
    fits.push({ said, line: r.line });
  }
  // Myth C as a fixed line, unless matters=straight already says it.
  if (l.matters !== "straight") straight.push(CERT_STRAIGHT);
  const answered = Object.keys(l).length > 0;
  return {
    fits,
    straight,
    noFit:
      answered && fits.length === 0
        ? `Sounds like 42X may not be the right fit right now, and that’s useful to know too. Your ${TRACKS[top].short} match still stands.`
        : undefined,
  };
}
