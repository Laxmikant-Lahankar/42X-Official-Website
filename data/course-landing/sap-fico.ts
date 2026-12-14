import { CONSULTANT_FAQS, EYEBROW, standardFaqs, type CourseLanding } from "./types";

export const SAP_FICO_LANDING: CourseLanding = {
  seoDescription:
    "SAP FICO course online or in Pune: GL, AP, AR, assets, GST and TDS, closing and controlling in S/4HANA, with a finance capstone. ~15.5 weeks.",
  eyebrow: EYEBROW,
  headlineAccent: "Run the books on SAP.",
  lede: "Turn your accounting knowledge into SAP FICO skills: ledgers, payables, receivables, GST, closing and controlling in S/4HANA.",
  totalWeeks: "~15.5",
  reading: ["which-sap-module-to-choose", "what-is-sap-course", "learn-sap-online"],
  scene: "finance",
  walk: {
    base: "/walks/sap-fico",
    // Facts come from the modules, highlights and capstone in data/courses.ts.
    beats: [
      {
        title: "Build the ledger",
        body: "Create the G/L accounts everything posts to, then set up document types, recurring entries and accruals.",
        module: "General ledger accounting, 1.5 weeks",
      },
      {
        title: "Pay every supplier",
        body: "Post vendor invoices and down payments, then set up the automatic payment program to pay what is due.",
        module: "Accounts payable, 1.5 weeks",
      },
      {
        title: "Get paid on time",
        body: "Post customer invoices and incoming payments, and set up dunning for the customers who pay late.",
        module: "Accounts receivable, 1.5 weeks",
      },
      {
        title: "Match every bank line",
        body: "Set up house banks and bank accounts, then reconcile each bank statement with your ledger.",
        module: "Bank accounting, 0.5 week",
      },
      {
        title: "Show where the money went",
        body: "Use cost centres, internal orders and profit centres to show managers what each part of the business costs and earns.",
        module: "Controlling, 1.5 weeks",
      },
      {
        title: "Then close the month",
        body: "Your capstone runs a simulated company in three Jira sprints: purchases, sales, GST, month-end and an issue to fix.",
        module: "Capstone project",
      },
    ],
    lesson: {
      text: "New to FICO? Start with a free 3D lesson on how a company's books are built in SAP.",
      label: "Walk the company",
      href: "/learn/sap-fico-company",
    },
  },
  roles: [
    { title: "AP / AR Process Analyst", station: "ap" },
    { title: "SAP FICO Consultant", station: "gl" },
    { title: "Bank Accounting Analyst", station: "bank" },
    { title: "GST & Tax Systems Analyst", station: "tax" },
    { title: "Cost Controlling Analyst", station: "co" },
    { title: "Financial Close Analyst", station: "close" },
  ],
  capstoneTitle: ["Your company.", "Your books, live."],
  capstoneLine:
    "Set up finance for a simulated company, close the month, then fix the issue we inject.",
  incident: {
    label: "Capstone · Injected issue",
    steps: [
      { tone: "alert", text: "Issue · Payment run skipped 12 vendors" },
      { tone: "work", text: "Investigating · Payment proposal log" },
      { tone: "work", text: "Root cause · Missing payment method in vendor master" },
      { tone: "ok", text: "Resolved · Vendors paid, fix documented" },
    ],
  },
  faqs: [
    ...standardFaqs({
      name: "SAP FICO",
      weeks: "~15.5",
      modules: 14,
      prerequisite:
        "No SAP experience needed. A commerce or accounting background helps, because FICO builds on debit and credit, ledgers, GST and costing. We start from SAP navigation and the enterprise structure, with 1-on-1 mentorship.",
    }),
    {
      question: "I'm a B.Com student. Is SAP FICO a good fit for me?",
      answer:
        "Usually, yes. FICO is where the accounting you studied runs in real companies: ledgers, payables, receivables, GST, assets and costing. You don't need to write code, though you learn basic debugging. What you add is how SAP is configured and how projects are delivered, which is what this course teaches.",
    },
    ...CONSULTANT_FAQS,
  ],
};
