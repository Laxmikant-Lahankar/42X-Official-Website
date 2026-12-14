import { ArrowRight, Clock, Gamepad2 } from "lucide-react";
import QuizLink from "@/components/QuizLink";

/** SAP module finder promo card, used in blog posts, the blog index and /courses. */
export default function QuizBanner({
  heading,
  text,
  button = "Find my SAP module",
  from,
  className = "",
}: {
  heading: string;
  text: string;
  button?: string;
  from: string;
  className?: string;
}) {
  return (
    <aside
      aria-label="SAP module finder quiz"
      className={`relative overflow-hidden rounded-2xl border border-[#5b8cff]/35 bg-gradient-to-br from-[#171a2b] via-[#0f1018] to-[#0b0b10] p-6 sm:p-8 ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_80%_at_100%_0%,rgba(123,61,255,0.2),transparent_70%),radial-gradient(ellipse_60%_70%_at_0%_100%,rgba(0,180,255,0.12),transparent_70%)]"
      />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#00E5FF]">
            <Gamepad2 aria-hidden className="size-4" /> Free SAP module quiz
          </p>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-white sm:text-2xl">{heading}</h2>
          <p className="mt-2 text-base leading-relaxed text-white/75">{text}</p>
        </div>
        <div className="shrink-0">
          <QuizLink
            from={from}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0070C0] to-[#7B3DFF] px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
          >
            {button} <ArrowRight aria-hidden className="size-4" />
          </QuizLink>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-white/70">
            <Clock aria-hidden className="size-3.5 text-[#00E5FF]" /> About 2 minutes, no SAP experience needed
          </p>
        </div>
      </div>
      <p className="relative mt-4 text-xs text-white/70">
        You share your name, WhatsApp number and email first, so a 42X mentor can talk your result through with you.
      </p>
    </aside>
  );
}
