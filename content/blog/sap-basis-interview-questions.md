---
author: 42X Academy Team
slug: sap-basis-interview-questions
seoTitle: "33 SAP BASIS Interview Questions & Answers | 42X Academy"
description: "33 SAP BASIS interview questions with answers and T-codes: architecture, transports, users, jobs, monitoring, HANA and real troubleshooting scenarios."
primaryKeyword: SAP BASIS interview questions
secondaryKeywords:
  - SAP BASIS interview questions and answers
  - SAP BASIS interview questions for freshers
  - SAP BASIS T-codes list
  - SAP BASIS scenario based interview questions
  - SAP work process types
  - SAP transport management interview questions
date: 2026-12-01T12:00:00.000+05:30
title: "33 SAP BASIS Interview Questions and Answers (Freshers to Experienced)"
intro: "SAP BASIS interview questions check whether you understand how an SAP system is built, how changes move safely from development to production, and how you keep a live system healthy when something goes wrong. This guide groups the questions interviewers ask most often, with short answers and the transaction codes you are expected to know, followed by troubleshooting scenarios where your approach matters more than a memorised answer."
faqs:
  - question: "How should a fresher prepare for an SAP BASIS interview?"
    answer: "Learn the architecture (application server, work processes, database, message and enqueue servers) and the transport flow until you can draw them. Then practise the everyday transactions in a real system: users, roles, jobs, transports and the logs you check when something breaks. Interviewers value calm, structured troubleshooting over long lists of codes."
  - question: "What are the most important SAP BASIS topics for interviews?"
    answer: "Three-tier architecture and work process types, clients, the Transport Management System, user and role administration, background jobs, system monitoring (work processes, logs, dumps, locks and update records), support packages and kernel updates, and SAP HANA basics. Experienced candidates are also asked about upgrades, S/4HANA conversions, performance and security."
  - question: "What do experienced SAP BASIS interviews focus on?"
    answer: "Beyond the basics, expect questions on upgrades and S/4HANA conversions with SUM, SAP HANA administration and backups, performance analysis, high availability, security notes and certificates, and how you handled real production incidents. Interviewers often ask you to walk through one problem you solved, step by step."
  - question: "Which SAP BASIS topics come up for S/4HANA projects?"
    answer: "System conversion from ECC with the Software Update Manager (SUM) and its Database Migration Option, SAP HANA administration, the Fiori front-end server and its connections to the back end, and maintenance planning. Knowing why conversions are urgent, such as SAP's 2027 ECC maintenance deadline, also helps."
  - question: "Which SAP BASIS transaction codes should I know for an interview?"
    answer: "At minimum: SU01 and PFCG for users and roles, STMS for transports, SM36 and SM37 for jobs, SM50 and SM66 for work processes, SM21 for the system log, ST22 for short dumps, SM12 for locks, SM13 for update records, SM59 for RFC connections and RZ10 for profile parameters. Know what each is for, not just its name."
cta:
  heading: "Learn BASIS on a real system"
  text: "Book a free session to see how our BASIS track teaches administration and troubleshooting hands-on. Live online from anywhere, or in class on J.M. Road, Pune."
  buttons:
    - label: Book a free session
      url: https://42xacademy.com/contact?intent=demo&src=blog-sap-basis-interview-questions
    - label: View the SAP BASIS course
      url: https://42xacademy.com/courses/sap-basis
---
## How to use these SAP BASIS interview questions

Treat these questions as a checklist of what you should be able to explain, not a script. Each answer is a starting point. In the interview, add how you used the tool or solved a similar problem. If you are still learning, our [SAP BASIS course](/courses/sap-basis) covers these areas with hands-on practice.

Freshers should be confident with architecture, clients, transports, users and jobs. Experienced candidates should expect deeper questions on performance, upgrades and production incidents. If you are new to the role itself, start with our guide [what is SAP BASIS](/blog/what-is-sap-basis).

## SAP architecture questions

Architecture questions come first in almost every BASIS interview. You should be able to draw the layers of an SAP system and explain what each component does.

### What is the three-tier architecture of SAP?

An SAP system has three layers. The presentation layer is the user's interface, such as SAP GUI or a browser for Fiori. The application layer runs the business logic on one or more application servers. The database layer stores the data; in S/4HANA this is SAP HANA.

### What is an SAP instance?

An instance is a group of processes on a host that share one set of memory and work processes. A system usually has a central services instance (ASCS) containing the message server and enqueue server, plus one or more application server instances that run the work processes.

### What are the work process types in SAP?

The main types are dialog (DIA, interactive user requests), update (writing changes to the database asynchronously), background (BTC, scheduled jobs), enqueue (ENQ, lock management) and spool (SPO, printing). Update work processes come in two kinds: V1 (UPD) for critical updates and V2 (UP2) for lower-priority ones such as statistics. In systems with a central services instance (ASCS), locks are handled by the standalone enqueue server, so application servers usually run no enqueue work processes. You see the work processes of a server in SM50, and their numbers are set by profile parameters.

### What does the dispatcher do?

The dispatcher on each application server receives user requests and distributes them to free work processes. If all dialog work processes are busy, requests wait in the dispatcher queue, which users experience as a slow or hanging system.

### What are the message server and enqueue server for?

The message server handles communication between application servers and helps distribute user logons across them. The enqueue server manages the lock table, so two users cannot change the same record at the same time.

### What is a client in SAP?

A client is a self-contained unit within an SAP system, with its own business data, users and client-specific settings, while sharing the same programs. Projects often use separate clients for configuration, testing and training. Clients are maintained in SCC4, and client copies are made with tools such as SCCL for a local copy.

## Transport Management System questions

Transport questions test whether you can move changes safely through the landscape. Expect to explain the path of a change from development to production and what to do when an import fails.

### What is a typical SAP system landscape?

A common landscape has three systems: development (DEV), quality assurance (QAS) and production (PRD). Changes are made in DEV, tested in QAS and imported into PRD. Transport routes in the Transport Management System define this path.

### What is a transport request?

A transport request records changes so they can be moved between systems. Workbench requests carry cross-client objects such as programs, while customizing requests carry client-specific configuration. Requests are managed in SE01, SE09 or SE10 and released before they can be imported.

### What is STMS used for?

STMS is the Transport Management System transaction. Administrators use it to configure the transport domain and routes and to import requests from the import queue into the target system, in the right order.

### An import ended with return code 8. What do you do?

Return code 8 means the import finished with errors. Open the transport logs to find the failing object and the reason, such as a syntax error or a missing dependent object. Then work with the developer or consultant to fix the cause and re-import, rather than forcing the import.

## User and authorization questions

User and role questions are common because they touch security and audit. Be clear about the difference between users, roles and profiles.

### How do you create a user and give access?

Users are created and maintained in SU01. Access is granted by assigning roles, which are built in PFCG. A role contains authorization objects and values, and PFCG generates the authorization profile behind it.

### A user gets "You are not authorized". How do you check why?

Ask the user to run SU53 immediately after the failed action. It shows the last failed authorization check, including the object and values. You then compare this with the user's roles and fix the role, following the change process, rather than adding broad access.

### What is the difference between a single role and a composite role?

A single role contains authorizations directly. A composite role groups several single roles so they can be assigned together, for example everything a buyer needs. Composite roles simplify assignment but do not contain authorizations themselves.

## Background job questions

Job questions check whether you can run and troubleshoot scheduled work, which often runs overnight in production.

### How do you schedule and monitor background jobs?

Jobs are defined in SM36, with steps, a start condition and optional periodic repetition. SM37 shows job status (scheduled, released, active, finished or cancelled) and the job log, which is the first place to look when a job fails.

### A job is running much longer than usual. What do you check?

Check in SM37 which step is running, then look at the work process in SM50 or SM66 to see what it is doing, for example a long database read or a wait on a lock. Compare data volumes with earlier runs and check for locks in SM12 before deciding whether to cancel.

## System monitoring and troubleshooting questions

These are the questions that show whether you can keep a production system healthy. Interviewers want a calm, step-by-step approach.

### Which transactions do you use for daily system checks?

Typical checks include SM51 for application servers, SM50 and SM66 for work processes, SM21 for the system log, ST22 for short dumps, SM12 for old locks, SM13 for failed update records, SM37 for cancelled jobs and database checks such as DB02. Many teams also use central monitoring tools.

### What is a short dump and how do you analyse it?

A short dump is a record of a program that terminated with a runtime error. ST22 shows what happened, where in the program it occurred and often hints at the cause. You check whether it is a one-off, a data problem or a program error, and involve the developer when code must change.

### What are update records and why do they fail?

When a user saves a transaction, many changes are written to the database asynchronously by update work processes. If an update fails, the record appears in SM13 and the user's change was not saved. You find the error, fix the cause and, where appropriate and agreed with the business, reprocess the record.

### What is SM59 used for?

SM59 manages RFC destinations, the connections SAP systems use to call each other or external programs. Connection and authorization tests in SM59 are a standard first step when an interface stops working.

## Patching, upgrades and HANA questions

Experienced candidates should expect questions about keeping systems current and the database underneath them.

### What is the difference between a support package and a kernel update?

Support packages update the ABAP repository (programs and objects) and are applied with SPAM, while add-ons are installed with SAINT. The kernel contains the executable programs of the SAP system, such as the dispatcher and work processes, and is updated by replacing the executables. Both need pre- and post-update checks.

### What is SUM?

The Software Update Manager (SUM) is SAP's tool for larger maintenance activities, such as release upgrades, support package stacks and system conversions to S/4HANA. Its Database Migration Option (DMO) can combine an update with a move to SAP HANA. For why these conversions matter now, see our guide to [SAP ECC end of support in 2027](/blog/sap-ecc-end-of-support-2027).

### How do you handle SAP Security Notes?

SAP publishes security notes on its monthly Patch Day. A BASIS team reviews them, prioritises by severity and by how exposed each system is, tests them and applies them through the normal change process. Our explainer on [November 2026 SAP security news](/blog/sap-security-incident-november-2026) shows why even "Medium" notes can matter on internet-facing systems.

### Where are profile parameters maintained?

Profile parameters are maintained in RZ10, in the default profile (for the whole system) or instance profiles (for one instance). Many changes need an instance restart, so they follow the change process like any other production change.

## Performance, HANA and operations questions for experienced candidates

Experienced candidates should expect deeper questions on performance, the database and day-to-day operations. These are where real project experience shows.

### Which transactions do you use for performance analysis?

ST03N shows workload and response times by transaction, user and time period. ST02 shows buffer usage and swaps, ST04 or DBACOCKPIT shows database performance, and ST06 shows operating system load. Together they help you decide whether a problem sits in the application, the database or the host.

### What is SNOTE used for?

SNOTE is the Note Assistant. It downloads SAP Notes and implements the code corrections they contain into the ABAP repository, checking prerequisites along the way. It is used for individual corrections between support packages, such as urgent security fixes.

### What is a system refresh?

A system refresh, or system copy, overwrites a test system such as QAS with a recent copy of production, so testing happens on realistic data. It needs careful pre- and post-steps, such as saving and restoring the target system's transport settings, RFC destinations and user data, and protecting sensitive data where required.

### How are SAP HANA databases backed up?

SAP HANA uses data backups, which save the full database, together with log backups, which save changes continuously so the database can be recovered to a point in time. For high availability and disaster recovery, HANA system replication keeps a secondary system in sync with the primary.

### What is the ICM?

The Internet Communication Manager (ICM) handles HTTP and HTTPS communication for the SAP system, for example for Fiori apps and web services. SMICM is used to monitor it, and the SAP Web Dispatcher usually sits in front of it to route and balance incoming web traffic.

### How do you start and stop an SAP system?

On the operating system level, the sapcontrol tool is used, for example with the StartSystem and StopSystem functions for a whole system. The database and the central services (ASCS) must be running before the application server instances start; stopping runs in reverse, with the application servers first.

## Quick reference: SAP BASIS T-codes for interviews

| T-code | Used for |
|---|---|
| SU01 / PFCG / SU53 | Users, roles, failed authorization checks |
| STMS / SE01 | Transports and transport requests |
| SM36 / SM37 | Scheduling and monitoring background jobs |
| SM50 / SM66 / SM51 | Work processes and application servers |
| SM21 / ST22 | System log and short dumps |
| SM12 / SM13 | Locks and update records |
| SM59 | RFC destinations |
| RZ10 | Profile parameters |
| SPAM / SAINT / SNOTE | Support packages, add-ons and SAP Notes |
| ST03N / ST02 / ST04 / ST06 | Workload, buffers, database and OS performance |
| SMICM / STRUST | ICM monitoring and SSL certificates |

## Scenario-based SAP BASIS interview questions

There is no single right answer to these. Explain what you check first, what each check tells you, and when you escalate. Here are four common ones with a sensible approach.

### Users say the system is very slow. What do you check?

Check SM66 or SM50 for busy or stuck work processes and the dispatcher queue, then look for long-running jobs, locks and database load. Compare with normal behaviour in ST03N before acting, so you fix the cause rather than the symptom.

### A transport worked in QAS but fails in PRD. What do you do?

Compare the import logs from both systems and check for missing prerequisite transports or differences between the systems. Avoid ad hoc fixes directly in production; correct the cause and re-import through the normal process.

### An interface to an external system has stopped. Where do you start?

Test the RFC destination in SM59, then check the system log and any queues the interface uses. Confirm whether credentials or certificates have changed recently, for example in STRUST.

### The file system or log volume is filling up. How do you handle it?

Identify what is growing, such as logs, traces or backups, and clear or archive it safely. Then set up monitoring and housekeeping so it does not happen again.

## How to prepare for an SAP BASIS interview

Practise in a real system until the transactions above feel familiar, and rehearse explaining each scenario out loud. If you can describe one real problem you solved, step by step, it will carry more weight than any list.

Our [SAP BASIS course](/courses/sap-basis) runs about 14 weeks across 11 modules, from SAP architecture and the system landscape, installation, user and client administration and the Transport Management System, to background jobs, database administration, performance monitoring, patches and support packages, and system monitoring, troubleshooting and security. Classes run live online for students anywhere and in a classroom in Pune. Not sure BASIS is the right track? Take the free [SAP module finder quiz](/sap-module-finder), read [which SAP module to choose](/blog/which-sap-module-to-choose), compare all [courses](/courses), or see our guide to [SAP classes in Pune](/sap-course-in-pune). Our course certificate is not an SAP certification; SAP runs its own exams separately.

42X Academy is an independent training provider and is not affiliated with SAP SE.

## Next step

If you want to practise these scenarios with a mentor, [book a free session](/contact?intent=demo&src=blog-sap-basis-interview-questions-body). We will look at your background and help you decide whether BASIS is the right path.
