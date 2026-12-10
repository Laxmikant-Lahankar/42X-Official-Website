/**
 * Server-side checks for lead forms (see components/SpamTrap.tsx).
 *
 * "bot": silently drop the submission but answer with success, so bots
 *        don't learn what tripped them.
 * "invalid": a real validation error the visitor should see.
 */

// Low on purpose: returning visitors (prefilled) and browser autofill submit in ~1s.
const MIN_FILL_MS = 300;
const URLISH = /(https?:\/\/|www\.|\.(com|net|ru|xyz|top|info|biz)\b|<|>)/i;
const EMAIL = /^[^\s@<>]{1,64}@[^\s@<>]+\.[a-z]{2,}$/i;

export type LeadInput = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  hp?: unknown;
  elapsedMs?: unknown;
};

export type SpamVerdict =
  | { ok: true; name: string; email: string; phone: string }
  | { ok: false; kind: "bot"; reason: string }
  | { ok: false; kind: "invalid"; message: string };

export function checkLead(body: LeadInput): SpamVerdict {
  if (typeof body.hp === "string" && body.hp.trim() !== "") {
    return { ok: false, kind: "bot", reason: "honeypot" };
  }
  // Unknown start time (null/missing) is not treated as a bot: losing a real
  // lead costs far more than letting an odd spam entry through.
  const elapsed = body.elapsedMs == null ? null : Number(body.elapsedMs);
  if (elapsed !== null && (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS)) {
    return { ok: false, kind: "bot", reason: `too fast (${body.elapsedMs})` };
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const phone = String(body.phone ?? "").trim();

  if (name.length < 2 || name.length > 80 || URLISH.test(name) || name.includes("@")) {
    return { ok: false, kind: "invalid", message: "Please enter your name." };
  }
  if (email.length > 120 || !EMAIL.test(email)) {
    return { ok: false, kind: "invalid", message: "Please enter a valid email address." };
  }
  const digits = phone.replace(/\D/g, "");
  if (phone.length > 25 || digits.length < 7 || digits.length > 15 || /[a-z]/i.test(phone)) {
    return { ok: false, kind: "invalid", message: "Please enter a valid phone number." };
  }
  return { ok: true, name, email, phone };
}
