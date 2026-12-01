"use client";

import { useEffect, useRef } from "react";

const HONEYPOT = "x42_hp";
const STARTED = "x42_t";

/**
 * Invisible anti-spam fields for lead forms. Put inside a <form>.
 * - A honeypot input that people never see (bots tend to fill every field).
 * - A timestamp of when the form appeared, to reject instant submissions.
 */
export function SpamTrap() {
  const started = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (started.current) started.current.value = String(Date.now());
  }, []);

  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
      <label>
        Leave this field empty
        <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
      <input type="hidden" name={STARTED} ref={started} defaultValue="" />
    </div>
  );
}

/** Read the anti-spam values from the submitted form, to send with the JSON body. */
export function readSpamTrap(form: HTMLFormElement): { hp: string; elapsedMs: number } {
  const data = new FormData(form);
  const t = Number(data.get(STARTED));
  return {
    hp: String(data.get(HONEYPOT) ?? ""),
    elapsedMs: t > 0 ? Date.now() - t : 0,
  };
}
