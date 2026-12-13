import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { Customsection } from "@/app/CustomSection";
import { JsonLd } from "@/components/JsonLd";
import { getPage } from "@/lib/pages";
import { LANDINGS } from "@/data/course-landing";
import { breadcrumbSchema, faqSchema, pageMeta } from "@/lib/seo";

const SLUG = "sap-course-in-pune";
const ADDRESS =
  "Office No. 15, 2nd Floor, Bhosale Shinde Arcade, opp. Lenskart, J.M. Road, Pune 411004";
const MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent("42X Academy, Bhosale Shinde Arcade, J.M. Road, Pune 411004");

/** The six SAP tracks taught in the Pune classroom (and online). */
const TRACKS: { slug: string; name: string; suits: string }[] = [
  { slug: "sap-fico", name: "SAP FICO", suits: "Commerce, accounting and finance backgrounds" },
  { slug: "sap-mm", name: "SAP MM", suits: "Commerce, supply chain and mechanical backgrounds" },
  { slug: "sap-sd", name: "SAP SD", suits: "Commerce, sales and business backgrounds" },
  { slug: "sap-ewm", name: "SAP EWM", suits: "Logistics, warehouse and engineering backgrounds" },
  { slug: "sap-abap", name: "SAP ABAP", suits: "Computer science, IT and MCA backgrounds" },
  { slug: "sap-basis", name: "SAP BASIS", suits: "IT, networking and systems backgrounds" },
];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage(SLUG);
  if (!page) return {};
  return pageMeta({
    title: page.seoTitle,
    description: page.description,
    path: `/${SLUG}`,
    absoluteTitle: true,
  });
}

const PROSE =
  "prose prose-invert prose-lg max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white prose-h2:mt-12 prose-h2:mb-4 prose-h2:border-t prose-h2:border-white/10 prose-h2:pt-8 prose-h2:text-2xl sm:prose-h2:text-3xl prose-h3:mt-8 prose-h3:mb-3 prose-h3:text-xl prose-p:text-base prose-p:leading-relaxed prose-p:text-white/80 sm:prose-p:text-lg prose-a:text-blue-400 prose-a:underline-offset-4 hover:prose-a:text-blue-300 prose-strong:font-semibold prose-strong:text-white prose-li:my-1 prose-li:text-white/80";

export default async function SapCourseInPunePage() {
  const page = await getPage(SLUG);
  if (!page) notFound();

  return (
    <div className="min-h-screen bg-black text-white">
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Courses", path: "/courses" },
          { name: "SAP Course in Pune", path: `/${SLUG}` },
        ])}
      />
      {page.faqs.length > 0 && <JsonLd data={faqSchema(page.faqs)} />}

      {/* Hero */}
      <Customsection>
        <div
          className="px-6 py-14 md:px-12 md:py-20"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 65% 45% at 50% 0%, rgba(59, 130, 246, 0.10), rgba(147, 51, 234, 0.04), transparent 75%)",
          }}
        >
          <div className="mx-auto max-w-4xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#00E5FF]">
              Classroom on J.M. Road · also live online
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
              {page.title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75 md:text-xl">
              Learn SAP MM, SD, EWM, ABAP or BASIS in our Pune classroom, with
              1-on-1 mentorship, weekday and weekend batches, and a capstone
              project you can show employers.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/contact?intent=demo&src=${SLUG}-hero`}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#00B4FF] to-[#7B3DFF] px-6 py-3 text-sm font-semibold text-white"
              >
                Book a free session <ArrowRight className="size-4" />
              </Link>
              <a
                href="https://wa.me/918484834242"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                <MessageCircle className="size-4" /> WhatsApp +91 84848 34242
              </a>
            </div>
          </div>
        </div>
      </Customsection>

      {/* Quick facts: tracks, classroom, batches and fees */}
      <Customsection>
        <div className="px-6 py-12 md:px-12 md:py-16">
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 lg:grid-cols-[1.6fr_1fr]">
            <section className="min-w-0">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                SAP courses in our Pune classroom
              </h2>
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-sm sm:text-base">
                  <thead>
                    <tr className="border-b border-white/15 text-white/50">
                      <th className="py-3 pr-4 font-medium">Course</th>
                      <th className="py-3 pr-4 font-medium">Duration</th>
                      <th className="py-3 font-medium">Suits</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TRACKS.map((t) => (
                      <tr key={t.slug} className="border-b border-white/10">
                        <td className="py-3 pr-4">
                          <Link
                            href={`/courses/${t.slug}`}
                            className="font-semibold text-white underline decoration-white/20 underline-offset-4 hover:decoration-white"
                          >
                            {t.name} course
                          </Link>
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4 text-white/75">
                          {LANDINGS[t.slug]?.totalWeeks} weeks
                        </td>
                        <td className="py-3 text-white/70">{t.suits}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-sm text-white/55">
                Plan for 8–12 hours a week. Every course has the same syllabus
                in class and online. Not sure which one fits you? Take the{" "}
                <Link
                  href="/sap-module-finder"
                  className="text-blue-400 underline underline-offset-4 hover:text-blue-300"
                >
                  60-second SAP module finder
                </Link>
                .
              </p>
            </section>

            <aside className="min-w-0 space-y-4">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <MapPin className="size-5 text-[#00E5FF]" /> Classroom
                </h2>
                <p className="mt-3 text-white/75">{ADDRESS}</p>
                <a
                  href={MAP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-sm font-semibold text-blue-400 underline underline-offset-4"
                >
                  Open in Google Maps
                </a>
                <p className="mt-4 flex items-center gap-2 text-white/75">
                  <Phone className="size-4 text-white/50" />
                  <a href="tel:+918484834242" className="hover:text-white">
                    +91 84848 34242
                  </a>
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <Clock className="size-5 text-[#00E5FF]" /> Batches and fees
                </h2>
                <p className="mt-3 text-white/75">
                  Weekday and weekend batches run in the classroom and live
                  online. Fees depend on the course and mode.
                </p>
                <Link
                  href={`/contact?intent=demo&src=${SLUG}-fees`}
                  className="mt-3 inline-block text-sm font-semibold text-blue-400 underline underline-offset-4"
                >
                  Ask for current fees and batch dates
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </Customsection>

      {/* Guide content (moved from the former blog post) */}
      <Customsection>
        <div className="px-6 py-12 md:px-12 md:py-16">
          <div className="mx-auto max-w-3xl">
            {page.intro && (
              <p className="border-l-2 border-blue-500/60 pl-5 text-lg leading-relaxed text-white/85 md:text-xl">
                {page.intro}
              </p>
            )}
            <article
              className={`${PROSE} mt-10`}
              dangerouslySetInnerHTML={{ __html: page.html }}
            />

            {page.faqs.length > 0 && (
              <section className="mt-14">
                <h2 className="border-t border-white/10 pt-8 text-2xl font-bold tracking-tight sm:text-3xl">
                  SAP course in Pune: questions people ask
                </h2>
                <div className="mt-6 space-y-4">
                  {page.faqs.map((f) => (
                    <div
                      key={f.question}
                      className="rounded-xl border border-white/10 bg-white/[0.02] p-5"
                    >
                      <h3 className="text-lg font-semibold text-white">{f.question}</h3>
                      <p className="mt-2 text-base leading-relaxed text-white/70">
                        {f.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className="mt-14 rounded-2xl border border-[#4a6fb5]/25 p-8 text-center md:p-10">
              <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
                Visit the classroom or join online
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-white/70">
                Book a free session to meet a mentor, see the course plan and
                choose the SAP track that fits your background.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  href={`/contact?intent=demo&src=${SLUG}-final`}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#00B4FF] to-[#7B3DFF] px-6 py-3 text-sm font-semibold text-white"
                >
                  Book a free session <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex items-center rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  View all courses
                </Link>
              </div>
              <p className="mt-6 text-xs text-white/45">
                42X Academy is an independent training provider and is not
                affiliated with SAP SE.
              </p>
            </section>
          </div>
        </div>
      </Customsection>
    </div>
  );
}
