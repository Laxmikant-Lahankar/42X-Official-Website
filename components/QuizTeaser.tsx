"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Clock,
  CodeXml,
  Compass,
  Gamepad2,
  Handshake,
  Radar,
  Server,
  ShoppingCart,
  Sparkles,
  Warehouse,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Customsection } from "@/app/CustomSection";
import SectionHeader from "./SectionHeader";
import Reveal from "./Reveal";
import { trackEvent } from "@/lib/analytics";
import { PERSONAS, TRACKS, TRACK_IDS, type TrackId } from "@/lib/moduleFinder";

const QUIZ_HREF = "/sap-module-finder";

const TRACK_ICON: Record<TrackId, LucideIcon> = {
  "sap-fico": Calculator,
  "sap-mm": ShoppingCart,
  "sap-sd": Handshake,
  "sap-ewm": Warehouse,
  "sap-abap": CodeXml,
  "sap-basis": Server,
};

const LEVELS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Compass, title: "Who you are", text: "Your stage, degree and work experience." },
  { icon: Radar, title: "What you love", text: "Rate six kinds of SAP work from 1 to 5 and watch your radar move." },
  { icon: BookOpen, title: "How you learn best", text: "Three quick picks. Your match won't change." },
];

/* White text sits on the darker accessible gradient (≥4.5:1). */
const BTN =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0070C0] to-[#7B3DFF] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_40px_-10px_rgba(123,61,255,0.8)] transition hover:-translate-y-0.5 hover:shadow-[0_0_50px_-8px_rgba(0,180,255,0.8)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

function play(from: string) {
  trackEvent("quiz_teaser_click", { quiz: "sap_module_finder", from });
}

export default function QuizTeaser() {
  const [pick, setPick] = useState<TrackId | null>(null);

  function choose(t: TrackId) {
    setPick(t);
    trackEvent("quiz_teaser_persona", { track: t });
  }

  const Icon = pick ? TRACK_ICON[pick] : Sparkles;

  return (
    <Customsection id="find-your-module" className="px-5 py-15 sm:px-10">
      <SectionHeader
        badge="Not sure which SAP module?"
        title={
          <>
            Six SAP modules. One fits you.{" "}
            <span className="bg-gradient-to-r from-[#00B4FF] to-[#7B3DFF] bg-clip-text font-semibold text-transparent">
              Find yours in a 2-minute game.
            </span>
          </>
        }
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        {/* Left: which one sounds like you? */}
        <Reveal className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f18] p-5 sm:p-7">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_0%_0%,rgba(0,180,255,0.12),transparent_70%)]" />
          <div className="relative">
            <h3 className="text-lg font-semibold text-white sm:text-xl">Which one sounds like you?</h3>
            <p className="mt-1 text-sm text-white/70">Tap a card to see what that module looks like day to day.</p>

            <div role="group" aria-label="SAP module personalities" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {TRACK_IDS.map((t) => {
                const I = TRACK_ICON[t];
                const on = pick === t;
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={on}
                    onClick={() => choose(t)}
                    className={`group flex min-h-[92px] flex-col items-start gap-2 rounded-xl border p-3 text-left transition duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white forced-colors:border-[CanvasText] ${
                      on
                        ? "border-[#00E5FF]/70 bg-[#0e2340] shadow-[0_0_30px_-10px_rgba(0,229,255,0.7)] forced-colors:border-[Highlight]"
                        : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                    }`}
                  >
                    <span
                      className={`flex size-9 items-center justify-center rounded-lg transition ${
                        on ? "bg-gradient-to-br from-[#00B4FF] to-[#7B3DFF]" : "bg-white/[0.06] group-hover:bg-white/[0.1]"
                      }`}
                    >
                      <I aria-hidden className={`size-4 ${on ? "text-white" : "text-[#00E5FF]"}`} />
                    </span>
                    <span className="text-sm font-semibold leading-tight text-white">{PERSONAS[t].title}</span>
                    <span className="text-xs font-medium text-white/70">{TRACKS[t].name}</span>
                  </button>
                );
              })}
            </div>

            <div
              aria-live="polite"
              className="mt-5 flex min-h-[132px] items-start gap-4 rounded-xl border border-white/10 bg-black/30 p-4 sm:p-5"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#00B4FF] to-[#7B3DFF]">
                <Icon aria-hidden className="size-5 text-white" />
              </span>
              {pick ? (
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#00E5FF]">
                    {PERSONAS[pick].title} = {TRACKS[pick].name}
                  </p>
                  <p className="mt-1 text-sm text-white">{PERSONAS[pick].line}</p>
                  <p className="mt-1 text-sm text-white/70">You&apos;d work on {TRACKS[pick].what}.</p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm">
                    <Link
                      href={TRACKS[pick].href}
                      className="inline-flex min-h-11 items-center gap-1 font-semibold text-white underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-white"
                    >
                      See the {TRACKS[pick].short} course <ArrowUpRight aria-hidden className="size-4" />
                    </Link>
                    <Link
                      href={QUIZ_HREF}
                      onClick={() => play("persona_card")}
                      className="inline-flex min-h-11 items-center gap-1 font-semibold text-[#00E5FF] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-white"
                    >
                      Not sure? Check with the game <ArrowRight aria-hidden className="size-4" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-white">More than one sounds like you?</p>
                  <p className="mt-1 text-sm text-white/70">
                    That&apos;s normal. The game weighs your background, experience and what you enjoy, then
                    matches you to one module and shows why.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        {/* Right: the game */}
        <Reveal className="relative overflow-hidden rounded-2xl border border-[#5b8cff]/40 bg-gradient-to-br from-[#171a2b] via-[#0f1018] to-[#0b0b10] p-5 shadow-[0_0_70px_-14px_rgba(91,140,255,0.55)] sm:p-7">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_100%_0%,rgba(123,61,255,0.22),transparent_70%),radial-gradient(ellipse_60%_70%_at_0%_100%,rgba(0,180,255,0.14),transparent_70%)]" />
          <div className="relative flex h-full flex-col">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#00E5FF]">
              <Gamepad2 aria-hidden className="size-4" /> Free game · SAP Module Finder
            </div>
            <h3 className="mt-2 text-2xl font-bold text-white sm:text-3xl">Three levels. One clear answer.</h3>

            <ol className="mt-5 space-y-3">
              {LEVELS.map((l, i) => {
                const I = l.icon;
                return (
                  <li key={l.title} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06]">
                      <I aria-hidden className="size-4 text-[#00E5FF]" />
                    </span>
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-white/70">Level {i + 1}</span>
                      <span className="block text-sm font-semibold text-white">{l.title}</span>
                      <span className="block text-sm text-white/70">{l.text}</span>
                    </span>
                  </li>
                );
              })}
            </ol>

            <ul className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-white">
              <li className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5">
                <Clock aria-hidden className="size-3.5 text-[#00E5FF]" /> About 2 minutes
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5">
                <Sparkles aria-hidden className="size-3.5 text-[#00E5FF]" /> No SAP experience needed
              </li>
              <li className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5">
                <Zap aria-hidden className="size-3.5 text-[#00E5FF]" /> Instant result
              </li>
            </ul>

            <div className="mt-auto pt-6">
              <Link href={QUIZ_HREF} onClick={() => play("game_card")} className={`${BTN} w-full sm:w-auto`}>
                <Gamepad2 aria-hidden className="size-4" /> Play the game
              </Link>
              <p className="mt-3 text-xs text-white/70">
                Free. You start by sharing your name, email and phone so a 42X mentor can talk your result through
                with you. No obligation.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </Customsection>
  );
}
