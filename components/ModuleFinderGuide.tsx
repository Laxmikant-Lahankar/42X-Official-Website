import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { PERSONAS, TRACKS, TRACK_IDS, type TrackId } from "@/lib/moduleFinder";
import { SITE, ORG_ID, faqSchema } from "@/lib/seo";

const SUITS: Record<TrackId, string> = {
  "sap-fico": "Commerce, accounting and finance graduates",
  "sap-mm": "Purchase, stores, supply chain and engineering backgrounds",
  "sap-sd": "Sales, customer service, billing and marketing backgrounds",
  "sap-ewm": "Logistics, warehouse and engineering backgrounds",
  "sap-abap": "Computer science and IT graduates who enjoy code",
  "sap-basis": "IT support, system administration and infrastructure backgrounds",
};

const FAQS = [
  {
    question: "Is the SAP module finder free?",
    answer:
      "Yes. The quiz is free and takes about 2 minutes. You share your name, WhatsApp number and email before you start, so a 42X mentor can talk your result through with you. There is no obligation to join a course.",
  },
  {
    question: "How does the quiz decide which SAP module is right for me?",
    answer:
      "You rate six kinds of SAP work from 1 to 5. Those ratings count the most. Your degree and any work experience add points to the modules they relate to, and the module with the highest total is your best match. You also see how the others scored.",
  },
  {
    question: "Do I need SAP experience to take the quiz?",
    answer:
      "No. The questions are about your background and what you enjoy, not about SAP screens or T-codes. Final-year students, fresh graduates and people changing careers can all take it.",
  },
  {
    question: "Which SAP modules does the quiz cover?",
    answer:
      "Six: FICO, MM, SD, EWM, ABAP and BASIS, which are the SAP tracks 42X Academy teaches. SAP has many more, such as SuccessFactors for HR, PP for production planning and QM for quality. If one of those fits you better, this quiz will not show it.",
  },
  {
    question: "Is the result final?",
    answer:
      "No. Treat it as a starting point. If two modules score close together, read about both or ask a mentor before you decide.",
  },
];

const LINK = "text-blue-400 underline underline-offset-4 hover:text-blue-300";

/** Server-rendered text under the quiz, so search engines and careful readers can see what it covers. */
export default function ModuleFinderGuide() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-14 sm:px-10 md:py-20">
      <JsonLd data={faqSchema(FAQS)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "SAP Module Finder",
          url: `${SITE.url}/sap-module-finder`,
          description:
            "Free quiz that matches your background and interests to one of six SAP modules: FICO, MM, SD, EWM, ABAP or BASIS.",
          applicationCategory: "EducationalApplication",
          operatingSystem: "Any",
          inLanguage: "en",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          publisher: { "@id": ORG_ID },
        }}
      />

      <section>
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Which SAP module is right for you?
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/75 sm:text-lg">
          The right SAP module is usually the one closest to what you studied, what you have worked on and what you
          enjoy. The SAP module finder turns that into a short quiz and compares six modules for you. Here is what each
          one involves.
        </p>

        <div tabIndex={0} role="region" aria-label="Six SAP modules compared" className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm sm:text-base">
            <caption className="sr-only">SAP modules list: what you work on and who each module suits</caption>
            <thead>
              <tr className="border-b border-white/15 text-white">
                <th scope="col" className="py-3 pr-4 font-semibold">SAP module</th>
                <th scope="col" className="py-3 pr-4 font-semibold">What you work on</th>
                <th scope="col" className="py-3 pr-4 font-semibold">Often suits</th>
                <th scope="col" className="py-3 font-semibold">Quiz result</th>
              </tr>
            </thead>
            <tbody>
              {TRACK_IDS.map((t) => (
                <tr key={t} className="border-b border-white/10 align-top">
                  <th scope="row" className="whitespace-nowrap py-4 pr-4 font-semibold">
                    <Link href={TRACKS[t].href} className={LINK}>{TRACKS[t].name}</Link>
                  </th>
                  <td className="py-4 pr-4 text-white/75 first-letter:uppercase">{TRACKS[t].what}</td>
                  <td className="py-4 pr-4 text-white/75">{SUITS[t]}</td>
                  <td className="whitespace-nowrap py-4 text-white/75">{PERSONAS[t].title}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-white/75">
          Prefer to read first? Our guide on{" "}
          <Link href="/blog/which-sap-module-to-choose" className={LINK}>choosing an SAP module as a fresher</Link>{" "}
          goes deeper into each role. New to SAP? Start with{" "}
          <Link href="/blog/what-is-sap-course" className={LINK}>what an SAP course is</Link>. Deciding between
          purchasing and sales? See <Link href="/blog/sap-mm-vs-sap-sd" className={LINK}>SAP MM vs SAP SD</Link>.
        </p>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">How the SAP module quiz works</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            ["Who you are", "Your stage, degree and work experience."],
            ["What you love", "Rate six kinds of SAP work from 1 to 5. This counts the most."],
            ["How you learn", "Three optional picks about your learning style. They don't change your match."],
          ].map(([title, text], i) => (
            <li key={title} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00E5FF]">Level {i + 1}</p>
              <h3 className="mt-1 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-1 text-base text-white/75">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14">
        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">SAP module finder: common questions</h2>
        <div className="mt-6 space-y-4">
          {FAQS.map((f) => (
            <div key={f.question} className="rounded-xl border border-white/10 bg-white/[0.02] p-5">
              <h3 className="text-lg font-semibold text-white">{f.question}</h3>
              <p className="mt-2 text-base leading-relaxed text-white/75">{f.answer}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-white/65">
          42X Academy is an independent training provider and is not affiliated with SAP SE.
        </p>
      </section>
    </div>
  );
}
