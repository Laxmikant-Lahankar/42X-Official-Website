import type { Metadata } from "next";
import Link from "next/link";
import { Customsection } from "@/app/CustomSection";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you requested does not exist or has moved.",
  robots: { index: false },
};

const LINKS = [
  { href: "/courses", label: "Browse all courses", code: "/n42X_COURSES" },
  { href: "/blog", label: "Read the blog", code: "/n42X_BLOG" },
  { href: "/contact?intent=demo&src=404", label: "Talk to a mentor", code: "/n42X_CONTACT" },
  { href: "/", label: "Back to the homepage", code: "/n42X_HOME" },
];

const POPULAR = [
  { href: "/courses/sap-fico", label: "SAP FICO" },
  { href: "/courses/sap-mm", label: "SAP MM" },
  { href: "/courses/sap-sd", label: "SAP SD" },
  { href: "/courses/sap-ewm", label: "SAP EWM" },
  { href: "/courses/sap-abap", label: "SAP ABAP" },
  { href: "/courses/sap-basis", label: "SAP BASIS" },
  { href: "/blog/which-sap-module-to-choose", label: "Which SAP module to choose?" },
];

/**
 * 404, styled as an SAP short dump (ST22), the error screen SAP users
 * recognise instantly. Rendered for unknown URLs and notFound() calls.
 */
export default function NotFound() {
  return (
    <Customsection>
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 md:py-20">
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0B1F44]/60 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
          {/* Dump header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-gradient-to-r from-[#00B4FF]/20 to-[#7B3DFF]/20 px-4 py-3 sm:px-6">
            <span className="font-mono text-xs tracking-wide text-[#C8B8FF]">
              ABAP runtime error · ST22
            </span>
            <span className="rounded bg-black/30 px-2 py-0.5 font-mono text-xs text-[#00E5FF]">
              HTTP 404
            </span>
          </div>

          <div className="space-y-8 px-4 py-6 font-mono text-sm sm:px-6 sm:py-8">
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-[13px]">
              <dt className="text-neutral-400">Runtime error</dt>
              <dd className="font-semibold text-white">PAGE_NOT_FOUND</dd>
              <dt className="text-neutral-400">Program</dt>
              <dd className="text-white">42XACADEMY.COM</dd>
              <dt className="text-neutral-400">Exception</dt>
              <dd className="text-white">CX_SY_URL_NOT_FOUND</dd>
            </dl>

            <section>
              <h1 className="font-sans text-2xl font-bold text-white sm:text-3xl">
                What happened?
              </h1>
              <p className="mt-2 font-sans text-[15px] leading-relaxed text-neutral-300">
                The page you requested does not exist or has moved. If you
                followed a link from our site, the link may be out of date.
              </p>
            </section>

            <section>
              <h2 className="font-sans text-lg font-semibold text-white">
                What can you do?
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="group flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/5 px-4 py-3 transition-colors hover:border-[#00B4FF]/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
                    >
                      <span className="font-sans text-[15px] font-medium text-white">
                        {l.label}
                      </span>
                      <span className="text-[10px] text-[#C8B8FF] group-hover:text-[#00E5FF]">
                        {l.code}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="font-sans text-lg font-semibold text-white">
                Popular pages
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {POPULAR.map((p) => (
                  <li key={p.href}>
                    <Link
                      href={p.href}
                      className="inline-block rounded-full border border-white/15 px-3 py-1.5 font-sans text-[13px] text-neutral-200 transition-colors hover:border-[#00B4FF] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF]"
                    >
                      {p.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-lg border border-white/10 bg-black/30 p-4 text-[12px] leading-relaxed text-neutral-400">
              <h2 className="mb-1 text-neutral-300">Error analysis</h2>
              <p>
                No transport request found for this URL. The object may have
                been renamed, moved to another package, or never imported into
                production.
              </p>
            </section>
          </div>
        </div>
      </div>
    </Customsection>
  );
}
