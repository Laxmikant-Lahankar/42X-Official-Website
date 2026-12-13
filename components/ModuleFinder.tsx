"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calculator,
  Check,
  Clock,
  CodeXml,
  Cog,
  Copy,
  GraduationCap,
  Handshake,
  Landmark,
  Laptop,
  Monitor,
  Mountain,
  MousePointerClick,
  Palette,
  PartyPopper,
  Receipt,
  RefreshCw,
  Rocket,
  RotateCcw,
  Server,
  Share2,
  ShoppingCart,
  Shuffle,
  Sparkles,
  Sprout,
  TrendingUp,
  Truck,
  UserRound,
  Warehouse,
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
  LOVES,
  PERSONAS,
  STAGES,
  TRACKS,
  TRACK_IDS,
  YEARS,
  experienceLevel,
  rank,
  reasons,
  type Answers,
  type Option,
  type TrackId,
} from "@/lib/moduleFinder";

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
};
const FIELD_ICON: Record<string, LucideIcon> = { finance: Calculator, it: Monitor };

const SCALE = [
  { n: 1, label: "Nope" },
  { n: 2, label: "Meh" },
  { n: 3, label: "Sure" },
  { n: 4, label: "Yes!" },
  { n: 5, label: "Love it" },
];

const GRAD = "bg-gradient-to-r from-[#00B4FF] to-[#7B3DFF]";

type ChoiceKey = "stage" | "background" | "years" | "field";
type Step =
  | { kind: "intro" }
  | { kind: "contact" }
  | { kind: "choice"; key: ChoiceKey; title: string; sub: string; options: Option[] }
  | { kind: "love"; index: number }
  | { kind: "result" };

function buildSteps(a: Answers): Step[] {
  const steps: Step[] = [
    { kind: "intro" },
    { kind: "contact" },
    { kind: "choice", key: "stage", title: "First up: where are you right now?", sub: "Pick one. No wrong answers.", options: STAGES },
    { kind: "choice", key: "background", title: "What did you study?", sub: "Your degree says more about SAP than you’d think.", options: BACKGROUNDS },
    { kind: "choice", key: "years", title: "How many years have you worked?", sub: "Count full-time work only.", options: YEARS },
  ];
  if (a.years !== "0") {
    steps.push({ kind: "choice", key: "field", title: "Which area have you worked in?", sub: "Experience here is a head start.", options: FIELDS });
  }
  LOVES.forEach((_, index) => steps.push({ kind: "love", index }));
  steps.push({ kind: "result" });
  return steps;
}

const EMPTY: Answers = { stage: "", background: "", years: "", field: "none", loves: {} };

type Contact = { name: string; email: string; phone: string };
type Trap = { hp: string; elapsedMs: number | null };
export type LeadStatus = "sending" | "sent" | "failed";

/* ---------- main ---------- */

export default function ModuleFinder() {
  const [answers, setAnswers] = useState<Answers>(EMPTY);
  const [pos, setPos] = useState(0);
  const [dir, setDir] = useState(1);
  const [contact, setContact] = useState<Contact | null>(null);
  const [status, setStatus] = useState<LeadStatus>("sending");
  const trap = useRef<Trap>({ hp: "", elapsedMs: null });
  const sent = useRef(false); // one lead per visit, so the CRM gets no duplicates
  const live = useRef({ contact, answers });
  useEffect(() => {
    live.current = { contact, answers };
  }, [contact, answers]);

  const steps = buildSteps(answers);
  const step = steps[pos];
  const isQuiz = (s: Step) => s.kind === "contact" || s.kind === "choice" || s.kind === "love";
  const total = steps.filter(isQuiz).length;
  const done = steps.slice(0, pos).filter(isQuiz).length;

  const go = (d: number) => {
    setDir(d);
    setPos((p) => Math.min(Math.max(p + d, 0), steps.length - 1));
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

  const start = () => {
    trackEvent("quiz_start", { quiz: "sap_module_finder" });
    go(1);
  };

  const saveContact = (c: Contact, t: Trap) => {
    trap.current = t;
    setContact(c);
    saveUserData(c);
    trackEvent("quiz_contact", { quiz: "sap_module_finder" });
    go(1);
  };

  const choose = (key: ChoiceKey, id: string) => {
    setAnswers((a) => ({ ...a, [key]: id, ...(key === "years" && id === "0" ? { field: "none" } : {}) }));
    setTimeout(() => go(1), 180);
  };

  const rate = (track: TrackId, n: number) => {
    const updated = { ...answers, loves: { ...answers.loves, [track]: n } };
    setAnswers(updated);
    if (steps[pos + 1]?.kind === "result") {
      trackEvent("quiz_complete", { quiz: "sap_module_finder", course: rank(updated)[0].track });
      if (contact && !sent.current) void sendLead(contact, updated);
    }
    setTimeout(() => go(1), 220);
  };

  const restart = () => {
    setAnswers(EMPTY);
    setDir(-1);
    setPos(2);
  };

  return (
    <div className={`relative mx-auto w-full px-4 py-8 sm:py-14 ${step.kind === "intro" ? "max-w-6xl" : "max-w-3xl"}`}>
      {isQuiz(step) && <Hud done={done} total={total} onBack={() => go(-1)} />}
      {step.kind === "result" && (
        <button
          type="button"
          onClick={() => go(-1)}
          className="mb-6 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm text-white/60 hover:bg-white/5 hover:text-white"
        >
          <ArrowLeft className="size-4" /> Change my answers
        </button>
      )}

      {step.kind === "love" && <LiveRadar answers={answers} />}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pos}
          initial={{ opacity: 0, x: dir * 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: dir * -40 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          {step.kind === "intro" && <Intro onStart={start} />}
          {step.kind === "contact" && <ContactStep initial={contact} onSave={saveContact} />}
          {step.kind === "choice" && (
            <Choice step={step} selected={answers[step.key]} onPick={(id) => choose(step.key, id)} />
          )}
          {step.kind === "love" && (
            <LoveCard
              index={step.index}
              value={answers.loves[LOVES[step.index].track]}
              onPick={(n) => rate(LOVES[step.index].track, n)}
            />
          )}
          {step.kind === "result" && (
            <Result
              answers={answers}
              name={contact?.name ?? ""}
              status={status}
              onRetry={() => contact && sendLead(contact, answers)}
              onRestart={restart}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ---------- pieces ---------- */

function ContactStep({ initial, onSave }: { initial: Contact | null; onSave: (c: Contact, t: Trap) => void }) {
  // Mounted only after "Let's play" (client side), so reading localStorage here is safe.
  const [form, setForm] = useState<Contact>(() => {
    if (initial) return initial;
    const u = getUserData();
    return { name: u?.name || "", phone: u?.phone || "", email: u?.email || "" };
  });
  const [error, setError] = useState("");
  const set = (key: keyof Contact, value: string) => {
    setError("");
    setForm((f) => ({ ...f, [key]: value }));
  };

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim()) {
      setError("Please fill in all three so we can save your result.");
      return;
    }
    // Same rules the server applies, so nothing fails silently at the end.
    const check = checkLead(form);
    if (!check.ok) {
      setError(check.kind === "invalid" ? check.message : "Please check your details.");
      return;
    }
    onSave({ name: check.name, email: check.email, phone: check.phone }, readSpamTrap(e.currentTarget));
  };

  const input =
    "h-13 w-full rounded-2xl border border-white/12 bg-black/30 px-4 py-3.5 text-base text-white outline-none transition-colors placeholder:text-white/40 focus:border-[#00c8ff]";

  return (
    <form
      onSubmit={submit}
      className="relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br from-[#0b1f44] to-[#140d36] p-6 sm:p-9"
    >
      <SpamTrap />
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-[#7B3DFF]/20 blur-3xl" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#00c8ff]">Player one</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-4xl">First, who’s playing?</h2>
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
      <p className="relative mt-3 text-white/70">
        We’ll save your result, and a 42X mentor will WhatsApp you to talk it through in a free one-on-one career
        session. No spam, no obligation.
      </p>

      <div className="relative mt-6 grid gap-3 sm:grid-cols-2">
        <input
          className={`${input} sm:col-span-2`}
          placeholder="Your name"
          autoComplete="name"
          value={form.name}
          onChange={(e) => set("name", e.target.value)}
          aria-label="Your name"
        />
        <input
          className={input}
          placeholder="WhatsApp number"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={form.phone}
          onChange={(e) => set("phone", e.target.value)}
          aria-label="WhatsApp number"
        />
        <input
          className={input}
          placeholder="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => set("email", e.target.value)}
          aria-label="Email"
        />
      </div>
      {error && <p className="relative mt-3 text-sm text-red-400">{error}</p>}
      <motion.button
        type="submit"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`relative mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl ${GRAD} px-6 py-4 text-base font-bold text-white shadow-[0_10px_40px_rgba(123,61,255,0.35)]`}
      >
        Start the quiz <ArrowRight className="size-5" />
      </motion.button>
      <p className="relative mt-3 text-xs text-white/45">
        We only use your details to contact you about your SAP plan. See our{" "}
        <Link href="/privacy" className="underline">
          privacy policy
        </Link>
        .
      </p>
    </form>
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
        <div className="relative">
          <h3 className="text-xl font-extrabold">We couldn’t save your result</h3>
          <p className="mt-1.5 text-sm text-white/70">Check your connection and try again, or message us directly.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={onRetry} className={`rounded-xl ${GRAD} px-5 py-2.5 text-sm font-bold`}>
              Try again
            </button>
            <a
              href="https://wa.me/918484834242"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold"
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
            <h3 className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">
              {status === "sent" ? `You’re on the list, ${first}!` : "Saving your result…"}
            </h3>
            <p className="mt-1.5 text-sm text-white/70 sm:text-base">
              A 42X mentor will WhatsApp you to go through your {TRACKS[track].short} result and set up your free
              one-on-one career session. No obligation.
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}


function Hud({ done, total, onBack }: { done: number; total: number; onBack: () => void }) {
  return (
    <div className="mb-6">
      <div className="mb-3 flex items-center justify-between text-sm">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-white/60 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00c8ff]"
        >
          <ArrowLeft className="size-4" /> Back
        </button>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-white/70">
          {Math.min(done + 1, total)} / {total}
        </span>
      </div>
      <div className="flex gap-1.5" aria-hidden="true">
        {Array.from({ length: total }).map((_, i) => (
          <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className={`h-full rounded-full ${GRAD}`}
              initial={false}
              animate={{ width: i < done ? "100%" : i === done ? "35%" : "0%" }}
              transition={{ duration: 0.4 }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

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
        <p className="mx-auto mt-5 max-w-md text-base text-white/70 sm:text-lg md:mx-0">
          Six SAP modules. One fits you best. Tell us about yourself, rate what you enjoy, and we’ll reveal your match.
        </p>

        <motion.button
          type="button"
          onClick={onStart}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className={`mt-8 inline-flex items-center gap-2 rounded-2xl ${GRAD} px-8 py-4 text-lg font-bold text-white shadow-[0_10px_40px_rgba(123,61,255,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white`}
        >
          Let’s play <ArrowRight className="size-5" />
        </motion.button>

        <div className="mt-7 flex flex-wrap justify-center gap-2 text-xs text-white/60 sm:text-sm md:justify-start">
          {[
            { icon: Clock, text: "About a minute" },
            { icon: MousePointerClick, text: "About 10 taps" },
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
  const reduce = useReducedMotion();
  const bob = (delay: number) =>
    reduce ? {} : { animate: { y: [0, -8, 0] }, transition: { duration: 4, repeat: Infinity, ease: "easeInOut" as const, delay } };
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
          <span className="block text-[11px] text-white/55">You are</span>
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

function Choice({
  step,
  selected,
  onPick,
}: {
  step: Extract<Step, { kind: "choice" }>;
  selected: string;
  onPick: (id: string) => void;
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">{step.title}</h2>
      <p className="mt-2 text-white/55">{step.sub}</p>
      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        {step.options.map((o, i) => {
          const Icon = (step.key === "field" && FIELD_ICON[o.id]) || OPTION_ICON[o.id] || Sparkles;
          const on = selected === o.id;
          return (
            <motion.button
              key={o.id}
              type="button"
              onClick={() => onPick(o.id)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.97 }}
              className={`group relative flex items-center gap-4 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00c8ff] ${
                on ? "border-[#00c8ff] bg-[#0d1a33]" : "border-white/10 bg-white/[0.03] hover:border-[#00c8ff]/60 hover:bg-[#0d1a33]"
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
                {o.hint && <span className="block text-sm text-white/50">{o.hint}</span>}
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
    </div>
  );
}

function LiveRadar({ answers }: { answers: Answers }) {
  const live = useMemo(() => rank(answers, true), [answers]);
  const max = Math.max(1, ...live.map((r) => r.score));
  const leader = live[0].score > 0 ? live[0].track : null;
  return (
    <div className="mb-6 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
      <p className="mb-2 px-1 text-[11px] font-semibold uppercase tracking-wider text-white/45">Your SAP radar · live</p>
      <div className="grid grid-cols-6 gap-1.5">
        {TRACK_IDS.map((t) => {
          const s = live.find((r) => r.track === t)!.score;
          const lead = t === leader;
          return (
            <div key={t} className="flex flex-col items-center gap-1.5">
              <div className="relative h-10 w-full overflow-hidden rounded-lg bg-white/[0.05] sm:h-12">
                <motion.div
                  className={`absolute inset-x-0 bottom-0 rounded-lg ${lead ? GRAD : "bg-white/20"}`}
                  initial={false}
                  animate={{ height: `${(s / max) * 100}%` }}
                  transition={{ type: "spring", stiffness: 140, damping: 18 }}
                />
              </div>
              <span className={`text-[11px] font-bold sm:text-xs ${lead ? "text-[#00E5FF]" : "text-white/50"}`}>
                {TRACKS[t].short}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LoveCard({ index, value, onPick }: { index: number; value?: number; onPick: (n: number) => void }) {
  const item = LOVES[index];
  const Icon = TRACK_ICON[item.track];
  const left = LOVES.length - index - 1;
  return (
    <div className="relative pb-4">
      {/* the deck of remaining cards */}
      {left > 1 && <div aria-hidden="true" className="absolute inset-x-6 bottom-0 top-4 rounded-3xl border border-white/5 bg-[#0b1530]" />}
      {left > 0 && <div aria-hidden="true" className="absolute inset-x-3 bottom-2 top-2 rounded-3xl border border-white/10 bg-[#0c1a3a]" />}

      <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br from-[#0b1f44] to-[#140d36] p-6 sm:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-[#7B3DFF]/20 blur-3xl" />
        <div className="relative flex items-center justify-between gap-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#00c8ff]">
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
        <h2 className="relative mt-5 text-2xl font-bold leading-snug tracking-tight sm:text-4xl">{item.text}</h2>

        <div className="relative mt-8 grid grid-cols-5 gap-2 sm:gap-3">
          {SCALE.map((s) => {
            const on = value === s.n;
            return (
              <motion.button
                key={s.n}
                type="button"
                onClick={() => onPick(s.n)}
                aria-label={`${s.n} out of 5, ${s.label}`}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.9 }}
                className={`flex flex-col items-center justify-end gap-2 rounded-2xl border py-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00c8ff] sm:py-4 ${
                  on ? "border-[#00c8ff] bg-[#00c8ff]/15" : "border-white/10 bg-white/[0.04] hover:border-[#00c8ff]/60"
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
                <span className="text-[11px] font-medium text-white/70 sm:text-sm">{s.label}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const THINKING = ["Reading your background…", "Weighing what you love…", "Matching you to six modules…"];

type ResultProps = { answers: Answers; name: string; status: LeadStatus; onRetry: () => void; onRestart: () => void };

function Result(props: ResultProps) {
  const [phase, setPhase] = useState(0); // 0–2 thinking, 3 revealed
  useEffect(() => {
    const t = setInterval(() => setPhase((p) => (p < 3 ? p + 1 : p)), 650);
    return () => clearInterval(t);
  }, []);

  if (phase < 3) {
    return (
      <div className="flex flex-col items-center py-16 text-center">
        <div className="relative size-28">
          <motion.div
            className="absolute inset-0 rounded-full border-4 border-transparent border-r-[#7B3DFF] border-t-[#00B4FF]"
            animate={{ rotate: 360 }}
            transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
          />
          <div className="absolute inset-3 flex items-center justify-center rounded-full bg-[#0b1f44]">
            <Sparkles className="size-9 text-[#00E5FF]" />
          </div>
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={phase}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-8 text-lg font-semibold text-white/80"
          >
            {THINKING[phase]}
          </motion.p>
        </AnimatePresence>
      </div>
    );
  }
  return <Reveal {...props} />;
}

function Reveal({ answers, name, status, onRetry, onRestart }: ResultProps) {
  const ranked = rank(answers);
  const top = ranked[0];
  const info = TRACKS[top.track];
  const persona = PERSONAS[top.track];
  const Icon = TRACK_ICON[top.track];
  const weeks = SAP_INTEREST.find((s) => s.id === top.track)?.detail?.split("·")[0].trim();

  return (
    <div className="relative">
      <Confetti />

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
              <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-5xl">{persona.title}</h2>
              <p className="mt-2 text-white/75">{persona.line}</p>
            </div>
          </div>
          <div className="relative mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
            <span className="text-sm text-white/60">Your SAP match</span>
            <span className={`rounded-full ${GRAD} px-4 py-1.5 text-sm font-bold`}>{info.name}</span>
            <span className="text-sm font-semibold text-[#00E5FF]">{top.pct}% match</span>
          </div>
        </div>
      </motion.div>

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
          <p className="mt-5 text-sm text-white/55">You’d work on {info.what}.</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="rounded-3xl border border-white/10 bg-white/[0.03] p-4"
        >
          <h3 className="px-2 pt-2 font-bold">All six, matched to you</h3>
          <RadarChart ranked={ranked} />
          <p className="px-2 pb-1 text-xs text-white/45">
            Runner-up: {TRACKS[ranked[1].track].name}. A guide, not a test of ability.
          </p>
        </motion.div>
      </div>

      <LeadStatusCard name={name} track={top.track} status={status} onRetry={onRetry} />

      <Share track={top.track} />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
        <Link href={info.href} className="text-[#00c8ff] underline-offset-4 hover:underline">
          Explore the {info.name} course{weeks ? ` (${weeks})` : ""}
        </Link>
        <button type="button" onClick={onRestart} className="inline-flex items-center gap-1.5 text-white/60 hover:text-white">
          <RotateCcw className="size-4" /> Play again
        </button>
      </div>
    </div>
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
    <svg viewBox="0 0 300 300" className="mx-auto w-full max-w-[300px]" role="img" aria-label="Radar chart of your match with each SAP module">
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
            fill={lead ? "#00E5FF" : "rgba(255,255,255,0.6)"}
          >
            {TRACKS[t].short}
          </text>
        );
      })}
    </svg>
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

function Share({ track }: { track: TrackId }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = (src: string) =>
    `https://42xacademy.com/sap-module-finder?utm_source=${src}&utm_medium=share&utm_campaign=module_finder`;
  const text = `I'm "${PERSONAS[track].title}" (${TRACKS[track].name}) on the 42X SAP module finder. Which SAP module fits you?`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text} ${shareUrl("copy")}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      trackEvent("quiz_share", { quiz: "sap_module_finder", method: "copy", course: track });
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
          onClick={() => trackEvent("quiz_share", { quiz: "sap_module_finder", method: "whatsapp", course: track })}
          className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-sm font-bold text-black"
        >
          <Share2 className="size-4" /> WhatsApp
        </a>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold hover:bg-white/5"
        >
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />} {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
