"use client";

import { useEffect, useRef } from "react";

/**
 * Invisible anti-spam fields for lead forms (checked in lib/spam.ts).
 *
 * - A honeypot text field that people never see; bots tend to fill it.
 * - The time the form appeared, so instant bot submits can be told apart.
 *
 * The start time lives in a data attribute that React does not manage.
 * (It used to sit in a hidden input with defaultValue="", which React reset
 * on every re-render, so real visitors' leads were dropped as "too fast".)
 */

const HONEYPOT = "x42_hp";
const STARTED_ATTR = "data-x42-started";

export function SpamTrap() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (el && !el.getAttribute(STARTED_ATTR)) el.setAttribute(STARTED_ATTR, String(Date.now()));
  }, []);

  return (
    <div
      ref={box}
      aria-hidden="true"
      style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}
    >
      <label>
        Leave this field empty
        <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

/** elapsedMs is null when the start time is unknown (the server then skips the timing check). */
export function readSpamTrap(form: HTMLFormElement): { hp: string; elapsedMs: number | null } {
  const hp = String(new FormData(form).get(HONEYPOT) ?? "");
  const t = Number(form.querySelector(`[${STARTED_ATTR}]`)?.getAttribute(STARTED_ATTR));
  return { hp, elapsedMs: t > 0 ? Date.now() - t : null };
}
