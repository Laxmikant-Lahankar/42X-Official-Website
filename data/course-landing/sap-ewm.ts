import { CONSULTANT_FAQS, EYEBROW, standardFaqs, type CourseLanding } from "./types";

export const SAP_EWM_LANDING: CourseLanding = {
  seoDescription:
    "SAP EWM training online or in Pune: inbound, outbound, RF, waves, yard and ERP integration, with a warehouse capstone and 1-on-1 mentorship. ~15.5 weeks.",
  eyebrow: EYEBROW,
  headlineAccent: "Run the warehouse. Own the system.",
  lede: "Configure, run and debug SAP Extended Warehouse Management, from goods receipt to goods issue.",
  totalWeeks: "~15.5",
  reading: ["sap-wm-vs-ewm", "which-sap-module-to-choose", "learn-sap-online"],
  scene: "warehouse",
  roles: [
    { title: "SAP EWM Consultant", station: "racks" },
    { title: "Warehouse Functional Consultant", station: "dock" },
    { title: "Supply Chain Systems Analyst", station: "conveyor" },
    { title: "S/4HANA Integration Specialist", station: "erp" },
    { title: "EWM Support Analyst", station: "monitor" },
    { title: "RF & Mobility Analyst", station: "scanner" },
  ],
  capstoneTitle: ["Your warehouse.", "Your go‑live."],
  capstoneLine:
    "We break your warehouse on purpose. You find the fault, fix it and demo the result.",
  incident: {
    label: "Capstone · Injected exception",
    steps: [
      { tone: "alert", text: "Exception · Warehouse task stuck in queue" },
      { tone: "work", text: "Investigating · Debugger on WT creation" },
      { tone: "work", text: "Root cause · Storage type search sequence" },
      { tone: "ok", text: "Resolved · Flow restored, stakeholders updated" },
    ],
  },
  faqs: [
    ...standardFaqs({
      name: "SAP EWM",
      weeks: "~15.5",
      modules: 13,
      prerequisite:
        "No. We start from EWM fundamentals and the warehouse structure. Graduates, logistics professionals and SAP consultants all follow the same path, with 1-on-1 mentorship.",
    }),
    ...CONSULTANT_FAQS,
    {
      question: "Will I get access to an SAP system to practise?",
      answer:
        "Yes. You get 3 months of access to an SAP system, so you can configure and run every process yourself, not just watch a demo. Practising in the system is how EWM really makes sense.",
    },
    {
      question: "Which EWM processes does the course cover?",
      answer:
        "Inbound (goods receipt, deconsolidation, putaway strategies), outbound (picking, WOCR, wave management, packing, staging, goods issue) and internal processes (ad hoc movements, posting changes, replenishment, physical inventory). We cover HU management, RF, process- and layout-oriented storage control (POSC/LOSC), exception codes, and integration with MM, SD, PP and QM. Advanced topics include yard, slotting, cross-docking and kitting.",
    },
    {
      question: "How much debugging and troubleshooting will I learn?",
      answer:
        "Enough to find the cause yourself. You learn to read qRFC queues, application logs and PPF actions, set breakpoints, trace warehouse task creation and locate the BAdI behind a behaviour. You won't write the ABAP fix. You'll learn to hand the ABAP developer a clear, reproducible case, as functional consultants do on real projects.",
    },
    {
      question: "Does it cover support projects as well as implementations?",
      answer:
        "Yes. We walk through implementation, rollout, upgrade and support projects, including how incidents, SLAs, change requests and enhancements are handled. We also cover what's in scope at each level, from L2/L3 support to senior consultant, lead and solution architect. Your capstone runs as three Jira sprints, from requirements to go-live and an injected production issue.",
    },
  ],
};
