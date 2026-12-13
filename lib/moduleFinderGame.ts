/**
 * Game layer for the SAP module finder: levels, XP, badges, feedback lines and share text.
 * Everything here is pure and derived from the player's answers, so nothing can drift or be farmed.
 * XP measures progress, not ability: a completed run is always exactly 1,000 XP.
 * Nothing rewards a particular answer value (data-quality guard).
 */
import {
  BACKGROUND_BONUS,
  FIELD_BONUS,
  LEARN,
  TRACKS,
  rank,
  type Answers,
  type TrackId,
} from "@/lib/moduleFinder";

export type ChoiceKey = "stage" | "background" | "years" | "field";
export type Level = 1 | 2 | 3;

/** Level 1 questions actually asked, given the answers so far (field only when the player has worked). */
export function l1Keys(a: Answers): ChoiceKey[] {
  return a.years === "0" ? ["stage", "background", "years"] : ["stage", "background", "years", "field"];
}

export const LEVEL_COUNT = 3;

export const LEVELS: Record<Level, { title: string; sub: (a: Answers) => string; chip: string; gain: number }> = {
  1: {
    title: "Who you are",
    // Years isn't answered yet at gate 1, so the honest count is "3 or 4" until it is.
    sub: (a) =>
      a.years === ""
        ? "3 or 4 quick picks about where you’re starting from."
        : `${l1Keys(a).length} quick picks about where you’re starting from.`,
    chip: "Player saved",
    gain: 100,
  },
  2: { title: "What you love", sub: () => "6 quick cards. Rate each one 1 to 5.", chip: "Origin Story unlocked", gain: 200 },
  3: {
    title: "How you learn best",
    sub: () => `${LEARN.length} quick picks. Final level. Your match won’t change.`,
    chip: "Radar Online unlocked",
    gain: 300,
  },
};

/** Myth vs reality cards carried by gates 2 and 3. Facts only, never "only at 42X". */
export const MYTHS: Partial<Record<Level, { myth: string; reality: string }>> = {
  // Fact: functional tracks need no coding; ABAP is programming (TRACKS). BASIS deliberately not mentioned.
  2: {
    myth: "You need to know coding for SAP FICO.",
    reality: "FICO, MM, SD and EWM are functional tracks. No coding needed. If you do like code, that’s what ABAP is for.",
  },
  // Fact: no prior SAP experience needed on any track.
  3: {
    myth: "You need SAP experience before you can start learning SAP.",
    reality:
      "No prior SAP experience needed on any of the six tracks. Your degree or work background is the head start. SAP is what you learn here.",
  },
};

/* ---------- XP ---------- */

export const XP = { setup: 100, l1Answer: 40, l1Level: 200, l2Answer: 35, l2Level: 300, l3Answer: 40, l3Level: 200, boss: 200 } as const;

export type GameState = { hasContact: boolean; answers: Answers; revealed: boolean };

function levelXp(done: number, count: number, per: number, total: number) {
  return per * done + (count > 0 && done === count ? total - per * count : 0);
}

export function progress(a: Answers) {
  const keys = l1Keys(a);
  return {
    l1: { done: keys.filter((k) => a[k] !== "").length, count: keys.length },
    l2: { done: Object.keys(a.loves).length, count: 6 },
    l3: { done: LEARN.filter((q) => a.learn[q.id]).length, count: LEARN.length },
  };
}

/** 100 + 200 + 300 + 200 + 200 = 1,000 for every completed run, whichever path was taken. */
export function xpFor(s: GameState): number {
  const p = progress(s.answers);
  return (
    (s.hasContact ? XP.setup : 0) +
    levelXp(p.l1.done, p.l1.count, XP.l1Answer, XP.l1Level) +
    levelXp(p.l2.done, p.l2.count, XP.l2Answer, XP.l2Level) +
    levelXp(p.l3.done, p.l3.count, XP.l3Answer, XP.l3Level) +
    (s.revealed ? XP.boss : 0)
  );
}

/* ---------- badges ---------- */

export type BadgeId = "origin" | "radar" | "blueprint" | "matched" | "signal" | "twoway";

export const BADGES: Record<BadgeId, { name: string; desc: (a: string, b: string) => string }> = {
  origin: { name: "Origin Story", desc: () => "You mapped where you’re starting from." },
  radar: { name: "Radar Online", desc: () => "You rated all six areas of SAP work." },
  blueprint: { name: "Learning Blueprint", desc: () => "You told us how you learn best." },
  matched: { name: "Module Matched", desc: () => "You found your SAP superpower." },
  signal: { name: "Clear Signal", desc: () => "Your answers pointed clearly to one module." },
  twoway: { name: "Two-Way Talent", desc: (a, b) => `${a} and ${b} were neck and neck for you.` },
};

/** One full rating step (love × 2). */
export const SIGNAL_GAP = 2;

/** signal and twoway are mutually exclusive, so a full run always earns exactly 5 badges. */
export function badgesFor(s: GameState): BadgeId[] {
  const p = progress(s.answers);
  const out: BadgeId[] = [];
  if (p.l1.done === p.l1.count) out.push("origin");
  if (p.l2.done === p.l2.count) out.push("radar");
  if (p.l3.done === p.l3.count) out.push("blueprint");
  if (s.revealed) {
    out.push("matched");
    const r = rank(s.answers);
    out.push(r[0].score - r[1].score >= SIGNAL_GAP ? "signal" : "twoway");
  }
  return out;
}

/* ---------- feedback lines (always true statements about the radar or the answer) ---------- */

const shortList = (ids: TrackId[]) => {
  const s = ids.map((t) => TRACKS[t].short);
  return s.length > 1 ? `${s.slice(0, -1).join(", ")} and ${s[s.length - 1]}` : s[0];
};

export function choiceFeedback(key: ChoiceKey, id: string): string | null {
  if (key === "stage") {
    if (id === "student" || id === "fresher") return "Early start. Good time to build a practical skill.";
    if (id === "working") return "Experience on board. SAP rewards it.";
    if (id === "break") return "Welcome back. Your earlier experience still counts.";
  }
  if (key === "background") {
    const bonus = Object.entries(BACKGROUND_BONUS[id] ?? {})
      .filter(([, v]) => (v ?? 0) >= 2)
      .map(([t]) => t as TrackId);
    if (bonus.length) return `Head start unlocked for ${shortList(bonus)}.`;
    return "Fresh eyes. Every module is open to you.";
  }
  if (key === "years") return id === "0" ? "Day one. Everyone starts here." : "Noted. One more pick to place your experience.";
  if (key === "field") {
    const bonus = Object.keys(FIELD_BONUS[id] ?? {}) as TrackId[];
    return bonus.length ? `That carries straight into ${shortList(bonus)}.` : "No problem. Your interests will decide this.";
  }
  return null;
}

/** Priority: leader change, then streak milestone, then a neutral echo of what the radar did. */
export function ratingFeedback(before: Answers, after: Answers, track: TrackId, n: number, streak: number): string {
  const b = rank(before, true)[0];
  const a = rank(after, true)[0];
  if (a.score > 0 && a.track !== b.track) return `New leader: ${TRACKS[a.track].short} takes the top spot.`;
  if (streak === 3) return "x3 streak · Halfway there.";
  if (streak === 5) return "x5 streak · Last card next.";
  const s = TRACKS[track].short;
  return [
    "",
    "Clear no. Knowing what’s not you helps too.",
    `${s} stays low.`,
    `${s} stays in the mix.`,
    `${s} is climbing.`,
    `${s} just lit up your radar.`,
  ][n];
}

/* ---------- share ---------- */

export function shareText(title: string, trackName: string, badges: BadgeId[]): string {
  const cond = badges.find((b) => b === "signal" || b === "twoway");
  const cleared = badges.includes("blueprint") ? "Cleared all 3 levels and unlocked" : "Found my match and unlocked";
  return `I'm "${title}" (${trackName}) on the 42X SAP module finder. ${cleared} ${badges.length} badges${
    cond ? `, including ${BADGES[cond].name}` : ""
  }. Which SAP module fits you?`;
}
