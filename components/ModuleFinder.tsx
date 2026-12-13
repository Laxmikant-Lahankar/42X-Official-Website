"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  Calculator,
  Check,
  CirclePlay,
  Clock,
  CodeXml,
  Cog,
  Compass,
  Copy,
  FolderKanban,
  GraduationCap,
  Hammer,
  Handshake,
  HeartHandshake,
  Landmark,
  Laptop,
  Layers,
  Lightbulb,
  ListChecks,
  MessageCircle,
  Monitor,
  Mountain,
  Palette,
  PartyPopper,
  Radar,
  Receipt,
  RefreshCw,
  Rocket,
  RotateCcw,
  Server,
  Share2,
  ShieldCheck,
  ShoppingCart,
  Shuffle,
  Snowflake,
  Sparkles,
  Split,
  Sprout,
  Target,
  TrendingUp,
  Trophy,
  Truck,
  UserRound,
  Users,
  Wallet,
  Warehouse,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { SpamTrap, readSpamTrap } from "@/components/SpamTrap";
import { trackEvent } from "@/lib/analytics";
import { checkLead } from "@/lib/spam";
import { getUserData, saveUserData } from "@/lib/userSession";
import { SAP_INTEREST } from "@/lib/interest";
import {
  BACKGROUNDS,
  FIELDS,
  LEARN,
  LEARN_FALLBACK,
  LOVES,
  PERSONAS,
  PROOF_NOTE,
  STAGES,
  TRACKS,
  TRACK_IDS,
  YEARS,
  experienceLevel,
  learnFit,
  rank,
  reasons,
  type Answers,
  type LearnId,
  type Option,
  type TrackId,
} from "@/lib/moduleFinder";
import {
  BADGES,
  LEVELS,
  LEVEL_COUNT,
  MYTHS,
  badgesFor,
  choiceFeedback,
  ratingFeedback,
  shareText,
  xpFor,
  type BadgeId,
  type ChoiceKey,
  type Level,
} from "@/lib/moduleFinderGame";

/* ---------- look-up tables ---------- */

const TRACK_ICON: Record<TrackId, LucideIcon> = {
  "sap-fico": Calculator,
  "sap-mm": ShoppingCart,
  "sap-sd": Handshake,
  "sap-ewm": Warehouse,
  "sap-abap": CodeXml,
  "sap-basis": Server,
};

const OPTION_ICON: Record<string, LucideIcon> = {
  // stage
  student: GraduationCap,
  fresher: Rocket,
  working: Briefcase,
  break: RefreshCw,
  // background
  commerce: Receipt,
  finance: Landmark,
  engineering: Cog,
  it: Laptop,
  other: Palette,
  // years
  "0": Sprout,
  "1": TrendingUp,
  "3": Zap,
  "6": Mountain,
  // field (finance/it have their own icons in FIELD_ICON)
  purchase: ShoppingCart,
  sales: Handshake,
  warehouse: Truck,
  none: Shuffle,
  // level 3
  doing: Hammer,
  asking: MessageCircle,
  structure: ListChecks,
  recorded: CirclePlay,
  project: FolderKanban,
  client: Lightbulb,
  team: Users,
  freeze: Snowflake,
  straight: ShieldCheck,
  mentor: HeartHandshake,
  practice: Wrench,
  fee: Wallet,
};
const FIELD_ICON: Record<string, LucideIcon> = { finance: Calculator, it: Monitor };

const BADGE_ICON: Record<BadgeId, LucideIcon> = {
  origin: Compass,
  radar: Radar,
  blueprint: BookOpen,
  matched: Trophy,
  signal: Target,
  twoway: Split,
};

const SCALE = [
  { n: 1, label: "Nope" },
  { n: 2, label: "Meh" },
  { n: 3, label: "Sure" },
  { n: 4, label: "Yes!" },
  { n: 5, label: "Love it" },
];

/** Brand gradient: icon tiles, bars, borders, decorative only. */
const GRAD = "bg-gradient-to-r from-[#00B4FF] to-[#7B3DFF]";
/** Text-safe gradient for white text on buttons and pills (≥ 4.5:1 across the whole gradient). */
const GRAD_TEXT = "bg-gradient-to-r from-[#0070C0] to-[#7B3DFF]";
const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00c8ff] focus-visible:ring-offset-2 focus-visible:ring-offset-black";
/** Only shown where a keyboard/mouse is likely. */
const POINTER_ONLY = "hidden [@media(hover:hover)_and_(pointer:fine)]:block";
const QUIZ = "sap_module_finder";

type Step =
  | { kind: "intro" }
  | { kind: "contact" }
  | { kind: "gate"; level: Level }
  | { kind: "choice"; key: ChoiceKey; title: string; sub: string; options: Option[] }
  | { kind: "love"; index: number }
  | { kind: "learn"; index: number }
  | { kind: "result" };

function buildSteps(a: Answers): Step[] {
  const steps: Step[] = [
    { kind: "intro" },
    { kind: "contact" },
    { kind: "gate", level: 1 },
    { kind: "choice", key: "stage", title: "First up: where are you right now?", sub: "Pick one. No wrong answers.", options: STAGES },
    { kind: "choice", key: "background", title: "What did you study?", sub: "Your degree says more about SAP than you’d think.", options: BACKGROUNDS },
    { kind: "choice", key: "years", title: "How many years have you worked?", sub: "Count full-time work only.", options: YEARS },
  ];
  if (a.years !== "0") {
    steps.push({ kind: "choice", key: "field", title: "Which area have you worked in?", sub: "Experience here is a head start.", options: FIELDS });
  }
  steps.push({ kind: "gate", level: 2 });
  LOVES.forEach((_, index) => steps.push({ kind: "love", index }));
  steps.push({ kind: "gate", level: 3 });
  LEARN.forEach((_, index) => steps.push({ kind: "learn", index }));
  steps.push({ kind: "result" });
  return steps;
}

const levelOf = (s: Step): Level | null =>
  s.kind === "gate" ? s.level : s.kind === "choice" ? 1 : s.kind === "love" ? 2 : s.kind === "learn" ? 3 : null;

const isQuestion = (s: Step) => s.kind === "choice" || s.kind === "love" || s.kind === "learn";

/** Question n of m inside the step's level. */
type Where = { level: Level; n: number; m: number };
function whereIn(steps: Step[], pos: number): Where | null {
  const level = levelOf(steps[pos]);
  if (!level || !isQuestion(steps[pos])) return null;
  const idx = steps.map((s, i) => ({ s, i })).filter(({ s }) => isQuestion(s) && levelOf(s) === level);
  return { level, n: idx.findIndex(({ i }) => i === pos) + 1, m: idx.length };
}

const EMPTY: Answers = { stage: "", background: "", years: "", field: "", loves: {}, learn: {} };

type Contact = { name: string; email: string; phone: string };
type Trap = { hp: string; elapsedMs: number | null };
export type LeadStatus = "sending" | "sent" | "failed";
type Flash = { text: string; id: number };

/* ---------- main ---------- */

export default function ModuleFinder() {
  const [answers, setAnswers] = useState<Answers>(EMPTY);
  const [pos, setPos] = useState(0);
  const [dir, setDir] = useState(1);
  const [contact, setContact] = useState<Contact | null>(null);
  const [status, setStatus] = useState<LeadStatus>("sending");
  const [feedback, setFeedback] = useState<Flash | null>(null);
  const [gain, setGain] = useState<Flash | null>(null);
  const trap = useRef<Trap>({ hp: "", elapsedMs: null });
  const sent = useRef(false); // one lead per visit, so the CRM gets no duplicates
  const seenGates = useRef(new Set<Level>()); // a gate shows only the first time forward
  const busy = useRef(false); // swallows double taps / held keys during the advance delay
  const streak = useRef(0); // level 2 cards in a row without Back (never depends on the rating value)
  const stepRef = useRef<HTMLDivElement>(null);
  const live = useRef({ contact, answers });
  useEffect(() => {
    live.current = { contact, answers };
  }, [contact, answers]);

  const steps = buildSteps(answers);
  const step = steps[pos];
  const where = whereIn(steps, pos);
  const xp = xpFor({ hasContact: !!contact, answers, revealed: false });

  /* navigation: Back never lands on a gate; forward shows each gate once */
  const target = (list: Step[], from: number, d: 1 | -1) => {
    let i = from + d;
    while (i > 0 && i < list.length - 1) {
      const s = list[i];
      if (s.kind === "gate" && (d < 0 || seenGates.current.has(s.level))) i += d;
      else break;
    }
    return Math.min(Math.max(i, 0), list.length - 1);
  };

  const moveTo = (list: Step[], i: number, d: 1 | -1) => {
    const s = list[i];
    if (s.kind === "gate") seenGates.current.add(s.level);
    setDir(d);
    setPos(i);
  };

  const back = () => {
    if (busy.current) return;
    streak.current = 0;
    setFeedback(null);
    moveTo(steps, target(steps, pos, -1), -1);
  };

  const flash = (text: string | null) =>
    setFeedback((f) => (text ? { text, id: (f?.id ?? 0) + 1 } : null));

  const award = (before: Answers, after: Answers, hasContact = !!contact) => {
    const d =
      xpFor({ hasContact, answers: after, revealed: false }) - xpFor({ hasContact: !!contact, answers: before, revealed: false });
    if (d > 0) setGain((g) => ({ text: `+${d}`, id: (g?.id ?? 0) + 1 }));
  };

  /** Records an answer, then advances after a short beat so the pick is visible. */
  const answer = (updated: Answers, line: (next: Step) => string | null, delay: number) => {
    busy.current = true;
    const list = buildSteps(updated);
    const next = target(list, pos, 1);
    award(answers, updated);
    setAnswers(updated);
    const text = line(list[next]);
    flash(list[next].kind === "gate" || list[next].kind === "result" ? null : text);
    setTimeout(() => {
      moveTo(list, next, 1);
      busy.current = false;
    }, delay);
    return list[next];
  };

  const payload = (c: Contact, course: string, years: string) =>
    JSON.stringify({ ...c, course, experienceLevel: experienceLevel(years), ...trap.current });

  const sendLead = async (c: Contact, a: Answers) => {
    const track = rank(a)[0].track;
    sent.current = true;
    setStatus("sending");
    try {
      const res = await fetch("/contact/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload(c, track, a.years),
      });
      if (!res.ok) throw new Error("Submit failed");
      trackEvent("generate_lead", { form: "module_finder", course: track });
      setStatus("sent");
    } catch {
      sent.current = false;
      setStatus("failed");
    }
  };

  // Gave their details but left before finishing: still send the lead, as a general SAP enquiry.
  useEffect(() => {
    const onLeave = () => {
      const { contact: c, answers: a } = live.current;
      if (!c || sent.current) return;
      sent.current = true;
      navigator.sendBeacon?.(
        "/contact/api",
        new Blob([payload(c, "sap", a.years || "0")], { type: "application/json" }),
      );
      trackEvent("generate_lead", { form: "module_finder_partial", course: "sap" });
    };
    window.addEventListener("pagehide", onLeave);
    return () => window.removeEventListener("pagehide", onLeave);
  }, []);

  /** Quiz done (last Level 3 answer or "Skip to my result"): the lead goes now. Level 3 answers are not sent. */
  const finish = (a: Answers, skipped: boolean) => {
    trackEvent("quiz_level3", { quiz: QUIZ, skipped: String(skipped) });
    trackEvent("quiz_complete", { quiz: QUIZ, course: rank(a)[0].track });
    if (contact && !sent.current) void sendLead(contact, a);
  };

  const start = () => {
    trackEvent("quiz_start", { quiz: QUIZ });
    moveTo(steps, 1, 1);
  };

  const saveContact = (c: Contact, t: Trap) => {
    trap.current = t;
    if (!contact) award(answers, answers, true);
    setContact(c);
    saveUserData(c);
    trackEvent("quiz_contact", { quiz: QUIZ });
    moveTo(steps, target(steps, pos, 1), 1);
  };

  const startLevel = (level: Level) => {
    if (busy.current) return;
    trackEvent("quiz_level_start", { quiz: QUIZ, level: String(level) });
    busy.current = true; // extra taps on the gate must not answer the first question
    setTimeout(() => (busy.current = false), 250);
    if (level === 2) streak.current = 0;
    moveTo(steps, target(steps, pos, 1), 1);
  };

  const choose = (key: ChoiceKey, id: string) => {
    if (busy.current) return;
    const updated = { ...answers, [key]: id, ...(key === "years" && id === "0" ? { field: "" } : {}) };
    answer(updated, () => choiceFeedback(key, id), 180);
  };

  const rate = (track: TrackId, n: number) => {
    if (busy.current) return;
    const updated = { ...answers, loves: { ...answers.loves, [track]: n } };
    streak.current += 1;
    const s = streak.current;
    answer(updated, () => ratingFeedback(answers, updated, track, n, s), 220);
  };

  const pickLearn = (q: LearnId, opt: string) => {
    if (busy.current) return;
    const updated = { ...answers, learn: { ...answers.learn, [q]: opt } };
    const next = answer(updated, () => (q === "proof" ? PROOF_NOTE : "Saved for your result."), 220);
    if (next.kind === "result") finish(updated, false);
  };

  const skipToResult = () => {
    if (busy.current) return;
    finish(answers, true);
    flash(null);
    moveTo(steps, steps.length - 1, 1);
  };

  const restart = () => {
    setAnswers(EMPTY);
    setFeedback(null);
    setGain(null);
    streak.current = 0;
    seenGates.current = new Set<Level>([1]);
    setDir(-1);
    setPos(2); // gate 1
  };

  // Focus the new step's heading once it has entered, so keyboard and screen-reader users land on it.
  const focusHeading = () => stepRef.current?.querySelector<HTMLElement>("[data-step-heading]")?.focus();

  /* keyboard play: 1–9 pick, Enter starts a level, Backspace / Alt+← goes back */
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t && (t.closest("input, textarea, select, [contenteditable='true']") || t.isContentEditable)) return;
    const playing = step.kind === "choice" || step.kind === "love" || step.kind === "learn";
    if ((e.key === "Backspace" && !e.altKey && !e.ctrlKey && !e.metaKey) || (e.altKey && e.key === "ArrowLeft")) {
      if (!playing) return;
      e.preventDefault();
      back();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (step.kind === "gate") {
      const onControl = t?.closest("button, a");
      if ((e.key === "Enter" || e.key === " " || e.key === "ArrowRight") && !onControl) {
        e.preventDefault();
        startLevel(step.level);
      }
      return;
    }
    if (!playing || !/^[1-9]$/.test(e.key)) return;
    const n = Number(e.key);
    if (step.kind === "choice") {
      const o = step.options[n - 1];
      if (o) choose(step.key, o.id);
    } else if (step.kind === "love") {
      if (n <= 5) rate(LOVES[step.index].track, n);
    } else {
      const q = LEARN[step.index];
      const o = q.options[n - 1];
      if (o) pickLearn(q.id, o.id);
    }
  });
  useEffect(() => {
    const h = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const showHud = step.kind !== "intro" && step.kind !== "result";

  return (
    <MotionConfig reducedMotion="user">
      <div className={`relative mx-auto w-full px-4 py-8 sm:py-14 ${step.kind === "intro" ? "max-w-6xl" : "max-w-3xl"}`}>
        {step.kind !== "intro" && <h1 className="sr-only">SAP module finder</h1>}
        {showHud && (
          <Hud steps={steps} pos={pos} xp={xp} gain={gain} showBack={step.kind !== "gate"} onBack={back} />
        )}
        {step.kind === "result" && (
          <button
            type="button"
            onClick={back}
            className={`mb-6 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm text-white/70 hover:bg-white/5 hover:text-white ${FOCUS}`}
          >
            <ArrowLeft className="size-4" /> Change my answers
          </button>
        )}

        {step.kind === "love" && <LiveRadar answers={answers} />}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            ref={stepRef}
            key={pos}
            initial={{ opacity: 0, x: dir * 40 }}
            animate={{ opacity: 1, x: 0 }}
            onAnimationComplete={(def) => {
              // only when the new step has finished entering (not on the old step's exit)
              if (typeof def === "object" && def !== null && "opacity" in def && def.opacity === 1) focusHeading();
            }}
            exit={{ opacity: 0, x: dir * -40 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {step.kind === "intro" && <Intro onStart={start} />}
            {step.kind === "contact" && <ContactStep initial={contact} onSave={saveContact} />}
            {step.kind === "gate" && (
              <LevelGate level={step.level} answers={answers} xp={xp} onStart={() => startLevel(step.level)} />
            )}
            {step.kind === "choice" && where && (
              <OptionStep
                qid={`q-${step.key}`}
                title={step.title}
                sub={step.sub}
                options={step.options}
                selected={answers[step.key]}
                where={where}
                iconFor={(id) => (step.key === "field" && FIELD_ICON[id]) || OPTION_ICON[id] || Sparkles}
                onPick={(id) => choose(step.key, id)}
              />
            )}
            {step.kind === "love" && where && (
              <LoveCard
                index={step.index}
                where={where}
                value={answers.loves[LOVES[step.index].track]}
                onPick={(n) => rate(LOVES[step.index].track, n)}
              />
            )}
            {step.kind === "learn" && where && (
              <OptionStep
                qid={`q-${LEARN[step.index].id}`}
                title={LEARN[step.index].title}
                sub={LEARN[step.index].sub}
                options={LEARN[step.index].options}
                selected={answers.learn[LEARN[step.index].id] ?? ""}
                where={where}
                iconFor={(id) => OPTION_ICON[id] || Sparkles}
                onPick={(id) => pickLearn(LEARN[step.index].id, id)}
                onSkip={skipToResult}
              />
            )}
            {step.kind === "result" && (
              <Result
                answers={answers}
                name={contact?.name ?? ""}
                hasContact={!!contact}
                status={status}
                onRetry={() => contact && sendLead(contact, answers)}
                onRestart={restart}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* feedback line: one polite live region, replaced on each answer */}
        <div role="status" className="mt-4 min-h-6">
          {feedback && step.kind !== "result" && step.kind !== "gate" && (
            <motion.p
              key={feedback.id}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-1.5 text-sm font-semibold text-[#00E5FF]"
            >
              <Sparkles className="size-3 flex-none" /> {feedback.text}
            </motion.p>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}

/* ---------- HUD ---------- */

function Hud({
  steps,
  pos,
  xp,
  gain,
  showBack,
  onBack,
}: {
  steps: Step[];
  pos: number;
  xp: number;
  gain: Flash | null;
  showBack: boolean;
  onBack: () => void;
}) {
  const reduce = useReducedMotion();
  const level = levelOf(steps[pos]);
  const groups = ([1, 2, 3] as Level[]).map((l) =>
    steps.map((s, i) => ({ s, i })).filter(({ s }) => isQuestion(s) && levelOf(s) === l),
  );
  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center justify-between gap-2 text-sm">
        {showBack ? (
          <button
            type="button"
            onClick={onBack}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-white/70 hover:bg-white/5 hover:text-white ${FOCUS}`}
          >
            <ArrowLeft className="size-4" /> Back
          </button>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80">
            {level ? `Level ${level} of ${LEVEL_COUNT}` : "Player setup"}
          </span>
          <span className="relative inline-flex items-center gap-1 rounded-full border border-[#00c8ff]/30 bg-[#00c8ff]/10 px-3 py-1 text-xs font-bold tabular-nums text-[#00E5FF]">
            <Zap className="size-3.5" /> {xp.toLocaleString("en-IN")} XP
            <AnimatePresence>
              {gain && !reduce && (
                <motion.span
                  key={gain.id}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 right-1 text-xs font-bold text-[#00E5FF]"
                  initial={{ opacity: 1, y: 0 }}
                  animate={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.6 }}
                >
                  {gain.text}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </div>
      </div>
      <div className="flex gap-3" aria-hidden="true">
        {groups.map((g, gi) => (
          <div key={gi} className="flex flex-1 gap-1" style={{ flexGrow: g.length }}>
            {g.map(({ i }) => (
              <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className={`h-full rounded-full ${GRAD} forced-colors:bg-[CanvasText]`}
                  initial={false}
                  animate={{ width: i < pos ? "100%" : i === pos ? "35%" : "0%" }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const srWhere = (w: Where) => `Level ${w.level}, question ${w.n} of ${w.m}: `;

/* ---------- level gate ---------- */

function LevelGate({ level, answers, xp, onStart }: { level: Level; answers: Answers; xp: number; onStart: () => void }) {
  const L = LEVELS[level];
  const myth = MYTHS[level];
  const ChipIcon = level === 1 ? UserRound : level === 2 ? BADGE_ICON.origin : BADGE_ICON.radar;
  return (
    <motion.div
      initial={{ scale: 0.96 }}
      animate={{ scale: 1 }}
      className="relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br from-[#0b1f44] to-[#140d36] p-6 sm:p-9"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-[#7B3DFF]/20 blur-3xl" />
      <p className="relative text-xs font-semibold uppercase tracking-wider text-[#00c8ff]">
        Level {level} of {LEVEL_COUNT}
      </p>
      <h2
        data-step-heading
        tabIndex={-1}
        className="relative mt-2 text-3xl font-extrabold tracking-tight focus:outline-none sm:text-5xl"
      >
        <span className="sr-only">Level {level}: </span>
        <span className="bg-gradient-to-r from-[#00B4FF] via-[#00E5FF] to-[#7B3DFF] bg-clip-text text-transparent">{L.title}</span>
      </h2>
      <p className="relative mt-3 text-white/75 sm:text-lg">{L.sub(answers)}</p>

      <div className="relative mt-5 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#00c8ff]/30 bg-[#00c8ff]/10 py-1 pl-1 pr-3 text-sm font-semibold text-white">
          <span className={`flex size-7 items-center justify-center rounded-full ${GRAD}`}>
            <ChipIcon className="size-4 text-white" />
          </span>
          {L.chip} · <span className="text-[#00E5FF]">+{L.gain} XP</span>
        </span>
        <span className="text-sm tabular-nums text-white/70">{xp.toLocaleString("en-IN")} XP so far</span>
      </div>

      {myth && (
        <div className="relative mt-6 grid gap-3 rounded-2xl border border-white/10 bg-black/25 p-4 sm:p-5">
          <p className="text-sm text-white/80">
            <span className="mr-2 rounded-md bg-white/10 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-white/80">Myth</span>
            “{myth.myth}”
          </p>
          <p className="text-sm text-white sm:text-base">
            <span className="mr-2 rounded-md bg-[#00c8ff]/15 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-[#00E5FF]">
              Reality
            </span>
            {myth.reality}
          </p>
        </div>
      )}

      <motion.button
        type="button"
        onClick={onStart}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`relative mt-7 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl ${GRAD_TEXT} px-6 py-4 text-base font-bold text-white shadow-[0_10px_40px_rgba(123,61,255,0.35)] sm:w-auto ${FOCUS}`}
      >
        Start Level {level} <ArrowRight className="size-5" />
      </motion.button>
      <p className={`relative mt-3 text-xs text-white/70 ${POINTER_ONLY}`}>Press Enter to start</p>
    </motion.div>
  );
}

/* ---------- contact ---------- */

type FieldErrors = Partial<Record<keyof Contact | "form", string>>;
const FIELD_ORDER: (keyof Contact)[] = ["name", "phone", "email"];

function ContactStep({ initial, onSave }: { initial: Contact | null; onSave: (c: Contact, t: Trap) => void }) {
  // Mounted only after "Let's play" (client side), so reading localStorage here is safe.
  const [form, setForm] = useState<Contact>(() => {
    if (initial) return initial;
    const u = getUserData();
    return { name: u?.name || "", phone: u?.phone || "", email: u?.email || "" };
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const set = (key: keyof Contact, value: string) => {
    setErrors((e) => ({ ...e, [key]: undefined, form: undefined }));
    setForm((f) => ({ ...f, [key]: value }));
  };

  const fail = (errs: FieldErrors) => {
    setErrors(errs);
    const first = FIELD_ORDER.find((k) => errs[k]);
    if (first) document.getElementById(`mf-${first}`)?.focus();
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const missing: FieldErrors = {};
    if (!form.name.trim()) missing.name = "Enter your name.";
    if (!form.phone.trim()) missing.phone = "Enter your WhatsApp number.";
    if (!form.email.trim()) missing.email = "Enter your email address.";
    if (Object.keys(missing).length) return fail(missing);
    // Same rules the server applies, so nothing fails silently at the end.
    const check = checkLead(form);
    if (!check.ok) {
      const msg = check.kind === "invalid" ? check.message : "Please check your details.";
      const key = /name/i.test(msg) ? "name" : /email/i.test(msg) ? "email" : /phone/i.test(msg) ? "phone" : "form";
      return fail({ [key]: msg });
    }
    onSave({ name: check.name, email: check.email, phone: check.phone }, readSpamTrap(e.currentTarget));
  };

  const input = (bad: boolean) =>
    `h-13 w-full rounded-2xl border bg-black/30 px-4 py-3.5 text-base text-white outline-none transition-colors placeholder:text-white/60 focus:border-[#00c8ff] focus-visible:ring-2 focus-visible:ring-[#00c8ff] ${
      bad ? "border-red-400" : "border-white/40"
    }`;

  const field = (key: keyof Contact, label: string, props: React.InputHTMLAttributes<HTMLInputElement>, wide = false) => (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={`mf-${key}`} className="mb-1.5 block text-sm font-medium text-white/80">
        {label}
      </label>
      <input
        id={`mf-${key}`}
        className={input(!!errors[key])}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        required
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `mf-${key}-err` : undefined}
        {...props}
      />
      {errors[key] && (
        <p id={`mf-${key}-err`} className="mt-1.5 text-sm text-red-400">
          {errors[key]}
        </p>
      )}
    </div>
  );

  return (
    <form
      onSubmit={submit}
      noValidate
      className="relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br from-[#0b1f44] to-[#140d36] p-6 sm:p-9"
    >
      <SpamTrap />
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-[#7B3DFF]/20 blur-3xl" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#00c8ff]">Player setup</p>
          <h2 data-step-heading tabIndex={-1} className="mt-2 text-2xl font-bold tracking-tight focus:outline-none sm:text-4xl">
            First, who’s playing?
          </h2>
        </div>
        <motion.span
          initial={{ rotate: -12, scale: 0.6 }}
          animate={{ rotate: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 14 }}
          className={`flex size-12 flex-none items-center justify-center rounded-2xl ${GRAD} shadow-[0_8px_30px_rgba(0,180,255,0.35)]`}
        >
          <UserRound className="size-6 text-white" />
        </motion.span>
      </div>
      <p className="relative mt-3 text-white/75">
        We’ll save your result, and a 42X mentor will WhatsApp you to talk it through in a free one-on-one career
        session. No spam, no obligation.
      </p>

      <div className="relative mt-6 grid gap-4 sm:grid-cols-2">
        {field("name", "Your name", { autoComplete: "name", placeholder: "e.g. Priya Sharma" }, true)}
        {field("phone", "WhatsApp number", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "e.g. 98765 43210" })}
        {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "you@example.com" })}
      </div>
      {errors.form && (
        <p role="alert" className="relative mt-3 text-sm text-red-400">
          {errors.form}
        </p>
      )}
      <motion.button
        type="submit"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`relative mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl ${GRAD_TEXT} px-6 py-4 text-base font-bold text-white shadow-[0_10px_40px_rgba(123,61,255,0.35)] ${FOCUS}`}
      >
        Start Level 1 <ArrowRight className="size-5" />
      </motion.button>
      <p className="relative mt-3 text-xs text-white/70">
        We only use your details to contact you about your SAP plan. See our{" "}
        <Link href="/privacy" className="underline">
          privacy policy
        </Link>
        .
      </p>
    </form>
  );
}

/* ---------- intro ---------- */

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="grid items-center gap-10 py-2 md:grid-cols-[1fr_1.05fr] md:gap-12 md:py-10">
      <div className="order-2 text-center md:order-1 md:text-left">
        <p className="inline-flex items-center gap-2 rounded-full border border-[#00c8ff]/30 bg-[#00c8ff]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#00c8ff]">
          <Sparkles className="size-3.5" /> The SAP module finder
        </p>
        <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
          What’s your{" "}
          <span className="bg-gradient-to-r from-[#00B4FF] via-[#00E5FF] to-[#7B3DFF] bg-clip-text text-transparent">
            SAP superpower?
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-base text-white/75 sm:text-lg md:mx-0">
          Six SAP modules. One fits you best. Play three quick levels: who you are, what you enjoy and how you learn. Then
          we reveal your match.
        </p>

        <motion.button
          type="button"
          onClick={onStart}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className={`mt-8 inline-flex min-h-13 items-center gap-2 rounded-2xl ${GRAD_TEXT} px-8 py-4 text-lg font-bold text-white shadow-[0_10px_40px_rgba(123,61,255,0.35)] ${FOCUS}`}
        >
          Let’s play <ArrowRight className="size-5" />
        </motion.button>

        <div className="mt-7 flex flex-wrap justify-center gap-2 text-xs text-white/75 sm:text-sm md:justify-start">
          {[
            { icon: Clock, text: "About 2 minutes" },
            { icon: Layers, text: "3 quick levels" },
            { icon: Zap, text: "Instant result" },
          ].map(({ icon: Icon, text }) => (
            <span key={text} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
              <Icon className="size-3.5 text-[#00c8ff]" /> {text}
            </span>
          ))}
        </div>
      </div>

      <HeroPhoto />
    </div>
  );
}

function HeroPhoto() {
  // No useReducedMotion branch here: this renders on the server, and a client-only branch caused a hydration
  // mismatch. <MotionConfig reducedMotion="user"> already turns this transform animation off.
  const bob = (delay: number) => ({
    animate: { y: [0, -8, 0] },
    transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const, delay },
  });
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, rotate: 1.5 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 16 }}
      className="relative order-1 mx-auto w-full max-w-md md:order-2 md:max-w-none"
    >
      <div aria-hidden="true" className="absolute -inset-6 rounded-[40px] bg-gradient-to-br from-[#00B4FF]/25 to-[#7B3DFF]/25 blur-3xl" />
      <div className={`relative rounded-[28px] ${GRAD} p-[2px] shadow-[0_24px_80px_rgba(0,0,0,0.6)]`}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[26px]">
          {/* Stock photo: Vitaly Gariev on Unsplash (free under the Unsplash License). Not 42X students. */}
          <Image
            src="/module-finder/team-at-work.jpg"
            alt="Young professionals working together around a computer"
            fill
            priority
            sizes="(min-width: 768px) 520px, 90vw"
            className="object-cover object-[30%_center]"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#060b1d]/85 via-[#060b1d]/10 to-transparent" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-[#00B4FF]/10 to-[#7B3DFF]/20 mix-blend-overlay" />
          <p className="absolute bottom-4 left-5 right-5 text-sm font-semibold text-white/90 sm:right-48 sm:text-base">
            Every SAP career starts with one module. <span className="text-[#00E5FF]">Find yours.</span>
          </p>
        </div>
      </div>

      {/* floating badges */}
      <motion.div
        {...bob(0)}
        aria-hidden="true"
        className="absolute -left-3 top-6 hidden items-center gap-2.5 rounded-2xl border border-white/10 bg-[#0b1f44]/90 px-3.5 py-2.5 shadow-xl backdrop-blur sm:flex"
      >
        <span className={`flex size-8 items-center justify-center rounded-xl ${GRAD}`}>
          <Calculator className="size-4 text-white" />
        </span>
        <span className="text-left leading-tight">
          <span className="block text-[11px] text-white/70">You are</span>
          <span className="block text-sm font-bold">The Money Mind</span>
        </span>
      </motion.div>
      <motion.div
        {...bob(1.2)}
        aria-hidden="true"
        className="absolute -right-3 top-1/3 hidden flex-col gap-1.5 rounded-2xl border border-white/10 bg-[#0b1f44]/90 p-3 shadow-xl backdrop-blur sm:flex"
      >
        {(["sap-fico", "sap-mm", "sap-sd"] as TrackId[]).map((t, i) => (
          <span key={t} className="flex items-center gap-2 text-xs font-bold text-white/80">
            <span className="w-9">{TRACKS[t].short}</span>
            <span className="h-1.5 w-16 overflow-hidden rounded-full bg-white/10">
              <span className={`block h-full rounded-full ${i === 0 ? GRAD : "bg-white/35"}`} style={{ width: `${[86, 58, 41][i]}%` }} />
            </span>
          </span>
        ))}
      </motion.div>
      <motion.div
        {...bob(2.4)}
        aria-hidden="true"
        className="absolute -bottom-5 right-8 hidden gap-2 rounded-2xl border border-white/10 bg-[#0b1f44]/90 p-2.5 shadow-xl backdrop-blur sm:flex"
      >
        {(["sap-ewm", "sap-abap", "sap-basis"] as TrackId[]).map((t) => {
          const Icon = TRACK_ICON[t];
          return (
            <span key={t} className="flex size-9 items-center justify-center rounded-xl bg-white/[0.06]">
              <Icon className="size-4 text-[#00E5FF]" />
            </span>
          );
        })}
      </motion.div>
    </motion.div>
  );
}

/* ---------- questions ---------- */

function OptionStep({
  qid,
  title,
  sub,
  options,
  selected,
  where,
  iconFor,
  onPick,
  onSkip,
}: {
  qid: string;
  title: string;
  sub: string;
  options: Option[];
  selected: string;
  where: Where;
  iconFor: (id: string) => LucideIcon;
  onPick: (id: string) => void;
  onSkip?: () => void;
}) {
  return (
    <div>
      <h2 id={qid} data-step-heading tabIndex={-1} className="text-2xl font-bold tracking-tight focus:outline-none sm:text-4xl">
        <span className="sr-only">{srWhere(where)}</span>
        {title}
      </h2>
      <p className="mt-2 text-white/70">{sub}</p>
      <div role="group" aria-labelledby={qid} className="mt-7 grid gap-3 sm:grid-cols-2">
        {options.map((o, i) => {
          const Icon = iconFor(o.id);
          const on = selected === o.id;
          return (
            <motion.button
              key={o.id}
              type="button"
              onClick={() => onPick(o.id)}
              aria-pressed={on}
              aria-keyshortcuts={String(i + 1)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              className={`group relative flex min-h-16 items-center gap-4 rounded-2xl border p-4 text-left transition-colors ${FOCUS} ${
                on
                  ? "border-[#00c8ff] bg-[#0d1a33] forced-colors:border-2 forced-colors:border-[Highlight]"
                  : "border-white/10 bg-white/[0.03] hover:border-[#00c8ff]/60 hover:bg-[#0d1a33]"
              }`}
            >
              <span
                className={`flex size-12 flex-none items-center justify-center rounded-xl transition-colors ${
                  on ? GRAD : "bg-white/[0.06] group-hover:bg-[#00c8ff]/15"
                }`}
              >
                <Icon className={`size-6 ${on ? "text-white" : "text-[#00E5FF]"}`} />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold sm:text-lg">{o.label}</span>
                {o.hint && <span className="block text-sm text-white/70">{o.hint}</span>}
              </span>
              {on && (
                <span className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full bg-[#00c8ff]">
                  <Check className="size-3.5 text-black" strokeWidth={3} />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className={`text-xs text-white/70 ${POINTER_ONLY}`}>Tip: press 1–{options.length}</p>
        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className={`ml-auto inline-flex min-h-11 items-center rounded-lg px-3 text-sm text-white/70 underline-offset-4 hover:text-white hover:underline ${FOCUS}`}
          >
            Skip to my result
          </button>
        )}
      </div>
    </div>
  );
}

function LiveRadar({ answers }: { answers: Answers }) {
  const live = useMemo(() => rank(answers, true), [answers]);
  const max = Math.max(1, ...live.map((r) => r.score));
  const leader = live[0].score > 0 ? live[0].track : null;
  return (
    <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
      <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-white/70">Your SAP radar · live</p>
      {/* not a live region: it would announce after every rating */}
      <p className="sr-only">{leader ? `Currently leading: ${TRACKS[leader].name}.` : "No leader yet."}</p>
      <div className="grid grid-cols-6 gap-1.5" aria-hidden="true">
        {TRACK_IDS.map((t) => {
          const s = live.find((r) => r.track === t)!.score;
          const lead = t === leader;
          return (
            <div key={t} className="flex flex-col items-center gap-1.5">
              <div className="relative h-10 w-full overflow-hidden rounded-lg bg-white/[0.05] sm:h-12">
                <motion.div
                  className={`absolute inset-x-0 bottom-0 rounded-lg ${lead ? GRAD : "bg-white/20"} forced-colors:bg-[CanvasText]`}
                  initial={false}
                  animate={{ height: `${(s / max) * 100}%` }}
                  transition={{ type: "spring", stiffness: 140, damping: 18 }}
                />
              </div>
              <span className={`text-[11px] font-bold sm:text-xs ${lead ? "text-[#00E5FF]" : "text-white/70"}`}>
                {TRACKS[t].short}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LoveCard({ index, where, value, onPick }: { index: number; where: Where; value?: number; onPick: (n: number) => void }) {
  const item = LOVES[index];
  const Icon = TRACK_ICON[item.track];
  const left = LOVES.length - index - 1;
  const hid = `love-q-${index}`;
  return (
    <div className="relative pb-4">
      {/* the deck of remaining cards */}
      {left > 1 && <div aria-hidden="true" className="absolute inset-x-6 bottom-0 top-4 rounded-3xl border border-white/5 bg-[#0b1530]" />}
      {left > 0 && <div aria-hidden="true" className="absolute inset-x-3 bottom-2 top-2 rounded-3xl border border-white/10 bg-[#0c1a3a]" />}

      <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br from-[#0b1f44] to-[#140d36] p-6 sm:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-[#7B3DFF]/20 blur-3xl" />
        <div className="relative flex items-center justify-between gap-4">
          <span aria-hidden="true" className="text-xs font-semibold uppercase tracking-wider text-[#00c8ff]">
            Would you enjoy this? · {index + 1} of {LOVES.length}
          </span>
          <motion.span
            initial={{ rotate: -12, scale: 0.6 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
            className={`flex size-12 flex-none items-center justify-center rounded-2xl ${GRAD} shadow-[0_8px_30px_rgba(0,180,255,0.35)]`}
          >
            <Icon className="size-6 text-white" />
          </motion.span>
        </div>
        <h2
          id={hid}
          data-step-heading
          tabIndex={-1}
          className="relative mt-5 text-2xl font-bold leading-snug tracking-tight focus:outline-none sm:text-4xl"
        >
          <span className="sr-only">{srWhere(where)}Would you enjoy this? </span>
          {item.text}
        </h2>

        <div role="group" aria-labelledby={hid} className="relative mt-8 grid grid-cols-5 gap-2 sm:gap-3">
          {SCALE.map((s) => {
            const on = value === s.n;
            return (
              <motion.button
                key={s.n}
                type="button"
                onClick={() => onPick(s.n)}
                aria-label={`${s.n} out of 5, ${s.label}`}
                aria-pressed={on}
                aria-keyshortcuts={String(s.n)}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.9 }}
                className={`flex min-h-14 flex-col items-center justify-end gap-2 rounded-2xl border py-3 transition-colors sm:py-4 ${FOCUS} ${
                  on
                    ? "border-[#00c8ff] bg-[#00c8ff]/15 forced-colors:border-2 forced-colors:border-[Highlight]"
                    : "border-white/10 bg-white/[0.04] hover:border-[#00c8ff]/60"
                }`}
              >
                <span
                  className="flex items-center justify-center rounded-full text-sm font-extrabold text-white"
                  style={{
                    width: 24 + s.n * 4,
                    height: 24 + s.n * 4,
                    background: `linear-gradient(135deg, rgba(0,180,255,${0.25 + s.n * 0.15}), rgba(123,61,255,${0.25 + s.n * 0.15}))`,
                  }}
                >
                  {s.n}
                </span>
                <span className="text-[11px] font-medium text-white/75 sm:text-sm">{s.label}</span>
              </motion.button>
            );
          })}
        </div>
        <p className={`relative mt-4 text-xs text-white/70 ${POINTER_ONLY}`}>Tip: press 1–5</p>
      </div>
    </div>
  );
}

/* ---------- result ---------- */

type ResultProps = {
  answers: Answers;
  name: string;
  hasContact: boolean;
  status: LeadStatus;
  onRetry: () => void;
  onRestart: () => void;
};

const learnDone = (a: Answers) => LEARN.every((q) => a.learn[q.id]);

function Result(props: ResultProps) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState(0); // 0–2 thinking, 3 revealed
  useEffect(() => {
    const t = setInterval(() => setPhase((p) => (p < 3 ? p + 1 : p)), 650);
    return () => clearInterval(t);
  }, []);
  // Each line names a real input the result uses.
  const thinking = [
    "Reading your origin story…",
    "Scanning your radar…",
    learnDone(props.answers) ? "Matching your learning style…" : "Matching you to six modules…",
  ];

  if (phase < 3) {
    return (
      <div data-step-heading tabIndex={-1} className="flex flex-col items-center py-16 text-center focus:outline-none">
        <h2 className="sr-only">Boss level: finding your match</h2>
        <div className="relative size-28" aria-hidden="true">
          {reduce ? (
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-r-[#7B3DFF] border-t-[#00B4FF]" />
          ) : (
            <motion.div
              className="absolute inset-0 rounded-full border-4 border-transparent border-r-[#7B3DFF] border-t-[#00B4FF]"
              animate={{ rotate: 360 }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
            />
          )}
          <div className="absolute inset-3 flex items-center justify-center rounded-full bg-[#0b1f44]">
            <BookOpen className="size-9 text-[#00E5FF]" />
          </div>
        </div>
        <div role="status" className="mt-8 min-h-7">
          <AnimatePresence mode="wait">
            <motion.p
              key={phase}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="text-lg font-semibold text-white/80"
            >
              {thinking[phase]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    );
  }
  return <Reveal {...props} />;
}

function Reveal({ answers, name, hasContact, status, onRetry, onRestart }: ResultProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);
  const ranked = rank(answers);
  const top = ranked[0];
  const second = ranked[1];
  const info = TRACKS[top.track];
  const persona = PERSONAS[top.track];
  const Icon = TRACK_ICON[top.track];
  const weeks = SAP_INTEREST.find((s) => s.id === top.track)?.detail?.split("·")[0].trim();
  const game = { hasContact, answers, revealed: true };
  const badges = badgesFor(game);
  const xp = xpFor(game);
  const s1 = info.short;
  const s2 = TRACKS[second.track].short;

  return (
    <div className="relative">
      <Confetti />

      {/* run-complete strip */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#00E5FF]">
          Boss level cleared · {xp.toLocaleString("en-IN")} XP
        </p>
        <BadgeRow badges={badges} s1={s1} s2={s2} />
      </motion.div>

      {/* persona card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 180, damping: 18 }}
        className={`rounded-[28px] ${GRAD} p-[2px] shadow-[0_20px_80px_rgba(123,61,255,0.35)]`}
      >
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#0b1f44] via-[#0d1638] to-[#1a0f45] p-6 sm:p-9">
          <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-[#00B4FF]/20 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <motion.div
              initial={{ rotate: -20, scale: 0 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 220, damping: 12, delay: 0.15 }}
              className={`flex size-20 flex-none items-center justify-center rounded-3xl ${GRAD} shadow-[0_10px_40px_rgba(0,180,255,0.4)] sm:size-24`}
            >
              <Icon className="size-10 text-white sm:size-12" />
            </motion.div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00E5FF]">You are</p>
              <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-3xl font-extrabold tracking-tight focus:outline-none sm:text-5xl">
                <span className="sr-only">You are </span>
                {persona.title}
              </h2>
              <p className="mt-2 text-white/75">{persona.line}</p>
            </div>
          </div>
          <div className="relative mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
            <span className="text-sm text-white/70">Your SAP match</span>
            <span className={`rounded-full ${GRAD_TEXT} px-4 py-1.5 text-sm font-bold text-white`}>{info.name}</span>
            <span className="text-sm font-semibold text-[#00E5FF]">{top.pct}% match</span>
          </div>
        </div>
      </motion.div>

      {/* badge shelf detail (larger screens; the row above covers mobile) */}
      <ul className="mt-4 hidden gap-2 sm:grid sm:grid-cols-2">
        {badges.map((b) => {
          const BIcon = BADGE_ICON[b];
          return (
            <li key={b} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5 text-sm">
              <span className={`flex size-8 flex-none items-center justify-center rounded-xl ${GRAD}`}>
                <BIcon className="size-4 text-white" />
              </span>
              <span>
                <span className="font-semibold">{BADGES[b].name}.</span>{" "}
                <span className="text-white/75">{BADGES[b].desc(s1, s2)}</span>
              </span>
            </li>
          );
        })}
      </ul>

      {/* why + radar */}
      <div className="mt-6 grid gap-4 sm:grid-cols-[1.1fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="rounded-3xl border border-white/10 bg-white/[0.03] p-6"
        >
          <h3 className="font-bold">Why {info.short} fits you</h3>
          <ul className="mt-4 space-y-3">
            {reasons(answers, top.track).map((r) => (
              <li key={r} className="flex gap-3 text-sm text-white/80 sm:text-base">
                <span className={`mt-0.5 flex size-5 flex-none items-center justify-center rounded-full ${GRAD}`}>
                  <Check className="size-3 text-white" strokeWidth={3} />
                </span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-white/70">You’d work on {info.what}.</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-3xl border border-white/10 bg-white/[0.03] p-4"
        >
          <h3 className="px-2 pt-2 font-bold">All six, matched to you</h3>
          <RadarChart ranked={ranked} />
          <p className="px-2 pb-1 text-xs text-white/70">
            {badges.includes("signal")
              ? `Clear Signal: ${s1} led ${s2} by a full rating step or more. A guide, not a test of ability.`
              : `Two-Way Talent: ${s1} and ${s2} were neck and neck. Worth asking your mentor about both. A guide, not a test of ability.`}
          </p>
        </motion.div>
      </div>

      <LearnFitCard answers={answers} top={top.track} />

      <LeadStatusCard name={name} track={top.track} status={status} onRetry={onRetry} />

      <Share track={top.track} badges={badges} />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link href={info.href} className={`inline-flex min-h-11 items-center rounded-lg px-1 text-[#00c8ff] underline-offset-4 hover:underline ${FOCUS}`}>
          Explore the {info.name} course{weeks ? ` (${weeks})` : ""}
        </Link>
        <button
          type="button"
          onClick={onRestart}
          className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-white/70 hover:text-white ${FOCUS}`}
        >
          <RotateCcw className="size-4" /> Replay
        </button>
      </div>
    </div>
  );
}

function BadgeRow({ badges, s1, s2 }: { badges: BadgeId[]; s1: string; s2: string }) {
  const [active, setActive] = useState<BadgeId | null>(null);
  return (
    <div className="mt-3">
      <ul className="flex flex-wrap gap-2" aria-label={`${badges.length} badges unlocked`}>
        {badges.map((b, i) => {
          const BIcon = BADGE_ICON[b];
          return (
            <li key={b}>
              <motion.button
                type="button"
                aria-label={`${BADGES[b].name}: ${BADGES[b].desc(s1, s2)}`}
                aria-pressed={active === b}
                onClick={() => setActive(b)}
                onFocus={() => setActive(b)}
                initial={{ scale: 0, rotate: -15 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 16, delay: 0.1 + i * 0.06 }}
                className={`flex size-11 items-center justify-center rounded-2xl ${GRAD} shadow-[0_6px_24px_rgba(0,180,255,0.3)] ${FOCUS}`}
              >
                <BIcon className="size-5 text-white" />
              </motion.button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 min-h-5 text-sm text-white/80 sm:hidden" aria-hidden="true">
        {active ? (
          <>
            <span className="font-semibold text-white">{BADGES[active].name}.</span> {BADGES[active].desc(s1, s2)}
          </>
        ) : (
          "Tap a badge to see what it means."
        )}
      </p>
    </div>
  );
}

function LearnFitCard({ answers, top }: { answers: Answers; top: TrackId }) {
  const answered = Object.keys(answers.learn).length > 0;
  const fit = learnFit(answers.learn, top);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="mt-6 rounded-3xl border border-white/10 bg-white/[0.03] p-6"
    >
      <h3 className="flex items-center gap-2 font-bold">
        <BookOpen className="size-5 text-[#00E5FF]" /> Why 42X fits how you learn
      </h3>
      <ul className="mt-4 space-y-4">
        {answered
          ? fit.fits.map((f) => (
              <li key={f.said} className="text-sm sm:text-base">
                <p className="text-white/70">You said: “{f.said}”</p>
                <p className="mt-1 text-white">{f.line}</p>
              </li>
            ))
          : LEARN_FALLBACK.map((l) => (
              <li key={l} className="flex gap-3 text-sm text-white sm:text-base">
                <span className={`mt-0.5 flex size-5 flex-none items-center justify-center rounded-full ${GRAD}`}>
                  <Check className="size-3 text-white" strokeWidth={3} />
                </span>
                <span>{l}</span>
              </li>
            ))}
      </ul>
      {fit.noFit && <p className="mt-4 text-sm text-white sm:text-base">{fit.noFit}</p>}
      {fit.straight.length > 0 && (
        <div className="mt-5 border-t border-white/10 pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#00E5FF]">Straight talk</h4>
          <ul className="mt-2 space-y-3">
            {fit.straight.map((s) => (
              <li key={s} className="text-sm text-white sm:text-base">
                {s}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-5 text-xs text-white/70">
        {answered ? "Based only on what you told us. " : ""}Bring this to your free one-on-one career session. No obligation.
      </p>
    </motion.div>
  );
}

function LeadStatusCard({ name, track, status, onRetry }: { name: string; track: TrackId; status: LeadStatus; onRetry: () => void }) {
  const first = name.trim().split(/\s+/)[0] || "there";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7 }}
      className="relative mt-6 overflow-hidden rounded-3xl border border-[#00c8ff]/30 bg-gradient-to-br from-[#0b1f44] to-[#160f3a] p-6 sm:p-8"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 size-64 rounded-full bg-[#00B4FF]/15 blur-3xl" />
      {status === "failed" ? (
        <div role="alert" className="relative">
          <h3 className="text-xl font-extrabold">We couldn’t save your result</h3>
          <p className="mt-1.5 text-sm text-white/75">Check your connection and try again, or message us directly.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={onRetry} className={`min-h-11 rounded-xl ${GRAD_TEXT} px-5 py-2.5 text-sm font-bold text-white ${FOCUS}`}>
              Try again
            </button>
            <a
              href="https://wa.me/918484834242"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-11 items-center rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold ${FOCUS}`}
            >
              WhatsApp +91 84848 34242
            </a>
          </div>
        </div>
      ) : (
        <div className="relative flex items-start gap-4">
          <span className={`flex size-12 flex-none items-center justify-center rounded-2xl ${GRAD}`}>
            {status === "sent" ? <Check className="size-6 text-white" strokeWidth={3} /> : <Sparkles className="size-6 text-white" />}
          </span>
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-[#00c8ff]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#00E5FF]">
              Next level unlocked
            </p>
            <h3 role="status" className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">
              {status === "sent" ? `You’re on the list, ${first}!` : "Saving your result…"}
            </h3>
            <p className="mt-1.5 text-sm text-white/75 sm:text-base">
              A 42X mentor will WhatsApp you to go through your {TRACKS[track].short} result and set up your free
              one-on-one career session. No obligation.
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function RadarChart({ ranked }: { ranked: ReturnType<typeof rank> }) {
  const C = 150;
  const R = 98;
  const pt = (i: number, f: number) => {
    const a = ((i * 60 - 90) * Math.PI) / 180;
    return [C + Math.cos(a) * R * f, C + Math.sin(a) * R * f] as const;
  };
  const ring = (f: number) => TRACK_IDS.map((_, i) => pt(i, f).join(",")).join(" ");
  const values = TRACK_IDS.map((t) => Math.max(0.08, ranked.find((r) => r.track === t)!.pct / 100));
  const top = ranked[0].track;
  return (
    <>
      <ul className="sr-only">
        {ranked.map((r) => (
          <li key={r.track}>
            {TRACKS[r.track].name}: {r.pct}% match
          </li>
        ))}
      </ul>
      <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-[300px]" aria-hidden="true">
        <defs>
          <linearGradient id="mf-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00B4FF" />
            <stop offset="100%" stopColor="#7B3DFF" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <polygon key={f} points={ring(f)} fill="none" stroke="rgba(255,255,255,0.1)" />
        ))}
        {TRACK_IDS.map((_, i) => {
          const [x, y] = pt(i, 1);
          return <line key={i} x1={C} y1={C} x2={x} y2={y} stroke="rgba(255,255,255,0.08)" />;
        })}
        <motion.polygon
          points={TRACK_IDS.map((_, i) => pt(i, values[i]).join(",")).join(" ")}
          fill="url(#mf-grad)"
          fillOpacity={0.35}
          stroke="url(#mf-grad)"
          strokeWidth={2.5}
          style={{ transformOrigin: "150px 150px" }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 120, damping: 14, delay: 0.6 }}
        />
        {TRACK_IDS.map((t, i) => {
          const [x, y] = pt(i, 1.24);
          const lead = t === top;
          return (
            <text
              key={t}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={lead ? 15 : 13}
              fontWeight={700}
              fill={lead ? "#00E5FF" : "rgba(255,255,255,0.75)"}
            >
              {TRACKS[t].short}
            </text>
          );
        })}
      </svg>
    </>
  );
}

const CONFETTI_COLORS = ["#00B4FF", "#7B3DFF", "#00E5FF", "#C8B8FF", "#FFFFFF"];

/** A fixed burst pattern (no randomness in render), in brand colours. */
const CONFETTI = Array.from({ length: 36 }, (_, i) => {
  const angle = (i / 36) * Math.PI * 2;
  const dist = 140 + ((i * 53) % 120);
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist * 0.7 - 60,
    r: (i * 47) % 360,
    c: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    long: i % 3 === 0,
  };
});

function Confetti() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-24 z-10">
      {CONFETTI.map((b, i) => (
        <motion.span
          key={i}
          className="absolute block rounded-[2px]"
          style={{ width: b.long ? 10 : 6, height: b.long ? 4 : 10, background: b.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 120], opacity: [1, 1, 0], rotate: b.r + 360 }}
          transition={{ duration: 1.6, ease: "easeOut", delay: 0.1 }}
        />
      ))}
    </div>
  );
}

function Share({ track, badges }: { track: TrackId; badges: BadgeId[] }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = (src: string) =>
    `https://42xacademy.com/sap-module-finder?utm_source=${src}&utm_medium=share&utm_campaign=module_finder`;
  const text = shareText(PERSONAS[track].title, TRACKS[track].name, badges);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text} ${shareUrl("copy")}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      trackEvent("quiz_share", { quiz: QUIZ, method: "copy", course: track });
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  return (
    <div className="mt-6 flex flex-col items-start gap-3 rounded-3xl border border-white/10 bg-white/[0.03] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <PartyPopper className="size-6 flex-none text-[#00E5FF]" />
        <p className="text-sm text-white/75">
          <span className="font-semibold text-white">Challenge your friends.</span> Who else in your class is{" "}
          {PERSONAS[track].title.replace(/^The /, "a ")}?
        </p>
      </div>
      <div className="flex gap-2">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text} ${shareUrl("whatsapp")}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("quiz_share", { quiz: QUIZ, method: "whatsapp", course: track })}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-sm font-bold text-black ${FOCUS}`}
        >
          <Share2 className="size-4" /> WhatsApp
        </a>
        <button
          type="button"
          onClick={copy}
          className={`inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/5 ${FOCUS}`}
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy link"}
        </button>
        <span role="status" className="sr-only">
          {copied ? "Link copied" : ""}
        </span>
      </div>
    </div>
  );
}
