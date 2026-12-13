/**
 * Scoring for the SAP module finder quiz (/sap-module-finder).
 * Pure functions so the logic can be read and tuned in one place.
 *
 * Score per track = love rating × 2 (2–10) + background bonus + work-area bonus (max 16).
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

const BACKGROUND_BONUS: Record<string, Partial<Record<TrackId, number>>> = {
  commerce: { "sap-fico": 3, "sap-mm": 1.5, "sap-sd": 1.5 },
  finance: { "sap-fico": 3, "sap-sd": 1, "sap-mm": 1 },
  engineering: { "sap-ewm": 2.5, "sap-mm": 2, "sap-basis": 1 },
  it: { "sap-abap": 3, "sap-basis": 2 },
  other: {},
};

const FIELD_BONUS: Record<string, Partial<Record<TrackId, number>>> = {
  finance: { "sap-fico": 3 },
  purchase: { "sap-mm": 3 },
  sales: { "sap-sd": 3 },
  warehouse: { "sap-ewm": 3 },
  it: { "sap-abap": 1.5, "sap-basis": 1.5 },
  none: {},
};

export type Answers = {
  stage: string;
  background: string;
  years: string;
  field: string;
  loves: Partial<Record<TrackId, number>>;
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
    out.push("Starting SAP early means you apply with a skill most freshers don’t have.");
  if (out.length === 0) out.push(`Your answers lean towards ${TRACKS[top].what}.`);
  return out.slice(0, 3);
}
