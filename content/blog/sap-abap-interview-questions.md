---
author: 42X Academy Team
slug: sap-abap-interview-questions
seoTitle: "32 SAP ABAP Interview Questions & Answers | 42X Academy"
description: "32 SAP ABAP interview questions with answers for freshers and experienced developers: Data Dictionary, reports, ALV, BAdIs, OO ABAP, BAPIs and performance."
primaryKeyword: SAP ABAP interview questions
secondaryKeywords:
  - SAP ABAP interview questions for freshers
  - SAP ABAP interview questions and answers
  - SAP ABAP on HANA interview questions
  - SAP ABAP scenario based interview questions
  - BAdI vs BAPI
date: 2026-12-07T12:30:00.000+05:30
title: "32 SAP ABAP Interview Questions and Answers for Freshers and Experienced"
intro: "SAP ABAP interview questions test whether you can read and write real ABAP code: the Data Dictionary, internal tables and database access, reports and ALV, enhancements, object-oriented ABAP, BAPIs and RFCs, and how you find and fix performance problems. This guide groups the questions interviewers ask most often by topic, with short answers and the T-codes you are expected to know, followed by scenario questions where your debugging approach matters more than a memorised answer."
faqs:
  - question: "How should a fresher prepare for an SAP ABAP interview?"
    answer: "Write code every day in a real system: a report with a selection screen and an ALV output, a BAdI implementation and a small class. Be ready to explain your code line by line. Interviewers value a clear explanation of one program you built over long lists of definitions."
  - question: "What are the most important SAP ABAP topics for interviews?"
    answer: "The Data Dictionary, internal tables, SELECT statements and FOR ALL ENTRIES, report events, ALV, enhancements and BAdIs, object-oriented ABAP, function modules, BAPIs and RFCs, data transfer and performance tuning. Experienced candidates are also asked about ABAP on HANA and newer development models."
  - question: "Which SAP ABAP T-codes should I know for an interview?"
    answer: "At minimum: SE11 (Data Dictionary), SE38 (ABAP editor), SE37 (function modules), SE24 (class builder), SE80 (object navigator), SE18 and SE19 (BAdIs), ST05 (SQL trace), SAT (runtime analysis), ST22 (short dumps) and SM59 (RFC destinations)."
  - question: "Do SAP ABAP interviews include coding tests?"
    answer: "Often, yes. Expect to write or explain short pieces of code, such as reading an internal table, a SELECT with FOR ALL ENTRIES or a simple class, and to spot performance problems in an example. Practise writing code without the editor's help."
  - question: "Are ABAP on HANA and RAP asked in ABAP interviews?"
    answer: "Increasingly, for experienced roles on S/4HANA projects. Interviewers may ask about CDS views, code pushdown and the RESTful Application Programming Model (RAP). For freshers, classic ABAP fundamentals still come first."
cta:
  heading: "Build real ABAP programs"
  text: "Book a free session to see how our SAP ABAP course takes you from fundamentals to BAdIs, BAPIs and performance tuning. Live online from anywhere, or in class on J.M. Road, Pune."
  buttons:
    - label: Book a free session
      url: https://42xacademy.com/contact?intent=demo&src=blog-sap-abap-interview-questions
    - label: View the SAP ABAP course
      url: https://42xacademy.com/courses/sap-abap
---
## How to use these SAP ABAP interview questions

Use these questions to check your understanding, not to memorise answers. Each answer is a short starting point. In an interview, show a small code example where you can, and be ready for "why would you do it that way?". If you are still learning, our [SAP ABAP course](/courses/sap-abap) covers these topics with hands-on programs, and our [ABAP developer roadmap](/blog/how-to-become-sap-abap-developer) shows the order to learn them.

Freshers should be confident with the Data Dictionary, internal tables, database access and reports. Experienced candidates should expect deeper questions on enhancements, object-oriented design, performance and scenarios.

## Data Dictionary questions

The Data Dictionary (SE11) defines the data every ABAP program uses. Expect questions here in almost every interview.

### What is the difference between a domain and a data element?

A domain defines the technical attributes of a field: data type, length and allowed values. A data element adds the business meaning on top of a domain: field labels and documentation. Many data elements can share one domain.

### What is the difference between a transparent table and a structure?

A transparent table exists in the database and stores data. A structure has no data in the database; it only defines a set of fields used in programs, for example as a work area or an interface parameter.

### What are the main types of views in the Data Dictionary?

A database view joins tables in the database and can be read like a table. A maintenance view lets users maintain data from related tables together, usually through a table maintenance screen. Other view types include projection and help views.

### What are lock objects?

Lock objects prevent two users from changing the same data at the same time. Creating a lock object in SE11 generates two function modules, ENQUEUE_<name> to set the lock and DEQUEUE_<name> to release it.

### What is a search help?

A search help provides the F4 list of possible values for a field. An elementary search help reads one source; a collective search help combines several elementary ones.

## Internal tables and database access questions

These questions test the code at the centre of most ABAP programs. Performance follow-ups are common.

### What are the types of internal tables?

Standard tables are accessed by index or a linear search. Sorted tables are always kept sorted by a key, so reads are faster. Hashed tables are accessed only by a unique key, with constant read time regardless of size, which suits large lookup tables.

### What is FOR ALL ENTRIES, and what is its common pitfall?

FOR ALL ENTRIES selects database rows that match entries in an internal table, avoiding a SELECT inside a loop. The pitfall is an empty driver table: the WHERE condition on it is then ignored and all rows are read. Always check that the table is not empty first, and remove duplicates.

### Why should you avoid SELECT inside a loop?

Each SELECT inside a loop is a separate database call, which multiplies database round trips and slows the program sharply on large data. Read the data once with a join or FOR ALL ENTRIES, then work with internal tables.

### What is the difference between SELECT SINGLE and SELECT UP TO 1 ROWS?

SELECT SINGLE is meant for reading one row by its full primary key. SELECT UP TO 1 ROWS reads the first row that matches any condition, typically with an ORDER BY to decide which row comes first.

## Reports and ALV questions

Report questions check how a program is structured and how results are shown to users.

### What is the order of events in a classical report?

The main events run in this order: LOAD-OF-PROGRAM, INITIALIZATION, AT SELECTION-SCREEN OUTPUT, AT SELECTION-SCREEN, START-OF-SELECTION and END-OF-SELECTION. TOP-OF-PAGE runs when a new list page starts, and AT LINE-SELECTION handles a double-click in an interactive list.

### What is the difference between PARAMETERS and SELECT-OPTIONS?

PARAMETERS creates a single input field. SELECT-OPTIONS creates a range input that lets users enter single values, intervals and exclusions; behind it is a range table with the fields SIGN, OPTION, LOW and HIGH.

### What ways are there to display an ALV report?

Common options are the function module REUSE_ALV_GRID_DISPLAY, the class CL_GUI_ALV_GRID inside a screen container, and the simpler object-oriented class CL_SALV_TABLE. CL_SALV_TABLE is quick for display; CL_GUI_ALV_GRID gives more control, such as editable cells.

### What are PBO and PAI in dialog programming?

In module pool (dialog) programs, Process Before Output (PBO) runs before a screen is shown, to prepare data and screen attributes. Process After Input (PAI) runs after the user acts, to validate input and handle commands. POH and POV handle F1 help and F4 value help.

## Enhancement questions

Enhancement questions test how you change standard SAP behaviour without modifying SAP's code.

### What enhancement techniques do you know?

Common techniques are user exits and customer exits (managed with SMOD and CMOD), Business Add-Ins (BAdIs), and the enhancement framework with implicit and explicit enhancement points. BAdIs and the enhancement framework are preferred in current systems.

### What is the difference between a classic BAdI and a new (kernel) BAdI?

Classic BAdIs are defined in SE18 and implemented in SE19, and called through a generated class. New BAdIs are part of the enhancement framework, called in code with GET BADI and CALL BADI, and are faster and better integrated.

### What is the difference between a BAdI and a BAPI?

A BAdI is an enhancement point where you add your own logic inside a standard process. A BAPI is a standardised, RFC-enabled function module that lets programs or external systems call SAP business functions, such as creating a sales order.

## Object-oriented ABAP questions

Object-oriented questions are now standard, because most new ABAP code is written in classes.

### What is the difference between a class and an interface?

A class defines attributes and methods with their implementation. An interface only declares methods, which classes then implement. A class can implement several interfaces, which allows polymorphism without inheritance.

### What is the difference between static and instance components?

Instance attributes and methods belong to each object, so each object has its own values. Static attributes and methods belong to the class itself and are shared by all objects; they can be used without creating an object.

### How are exceptions handled in OO ABAP?

Class-based exceptions are raised with RAISE EXCEPTION and caught with TRY, CATCH and CLEANUP blocks. Exception classes inherit from CX_STATIC_CHECK, CX_DYNAMIC_CHECK or CX_NO_CHECK, which control whether they must be declared.

## Function modules, BAPIs and RFC questions

These questions cover how ABAP code is reused and how systems talk to each other.

### What is the difference between a function module and a method?

A function module (SE37) is a reusable procedure inside a function group, and can be remote-enabled for RFC. A method belongs to a class and works with that class's attributes. New logic is usually written in classes; function modules remain common for RFC and older code.

### What types of RFC do you know?

Synchronous RFC waits for the result. Asynchronous RFC continues without waiting. Transactional RFC (tRFC) ensures a call is executed exactly once, and queued RFC (qRFC) also keeps the calls in order. RFC destinations are maintained in SM59.

### How do you commit after calling a BAPI?

Most BAPIs do not commit their changes themselves. After checking the RETURN table for errors, call BAPI_TRANSACTION_COMMIT to save, or BAPI_TRANSACTION_ROLLBACK to undo.

## Data transfer questions

Data transfer questions are common on migration and support projects.

### What is the difference between call transaction and session method in BDC?

Both use batch data communication (BDC) to enter data through screens. Call transaction processes the data immediately and returns messages to the program. The session method creates a batch input session, processed later in SM35 with a log, which suits large volumes and error handling.

### What tools are used for data migration in S/4HANA?

Older systems often used LSMW and BDC. For S/4HANA, SAP's main tool is the SAP S/4HANA Migration Cockpit, which loads data through predefined migration objects. IDocs and BAPIs are also used for loads and interfaces.

## Performance and debugging questions

These questions show whether you can find and fix problems in production code.

### Which tools do you use to find a performance problem?

ST05 (SQL trace) shows database calls and how long they take. SAT (runtime analysis) shows where a program spends its time. The Code Inspector (SCI) and the ABAP Test Cockpit (ATC) find common performance and quality issues in code before it is transported.

### What breakpoint types do you know?

Session breakpoints last for the user's session, external breakpoints also catch calls from outside, such as from a web application, and watchpoints stop the program when a variable reaches a value. Entering /h in the command field starts debugging for the next action.

## ABAP on HANA and newer topics

Experienced roles on S/4HANA projects increasingly ask about these. Treat them as next steps after the classic fundamentals.

### What is code pushdown?

Code pushdown means moving data-heavy calculations from the ABAP application server to the SAP HANA database, which processes large data sets faster. CDS views and ABAP Managed Database Procedures (AMDP) are the main techniques.

### What are CDS views and RAP?

Core Data Services (CDS) views define data models in the database, with associations and annotations that apps can use directly. The ABAP RESTful Application Programming Model (RAP) builds transactional apps and services on CDS views, and is central to ABAP Cloud development.

## Scenario-based SAP ABAP interview questions

Scenario questions have no single right answer. Explain how you would investigate, which tools you use and how you would confirm the fix.

### A report that used to run in seconds now takes minutes. What do you do?

Run an SQL trace (ST05) and a runtime analysis (SAT) to see whether the time goes into database reads or ABAP processing. Look for SELECTs inside loops, missing WHERE conditions or index support, and large linear reads on standard tables that should be sorted or hashed.

### A program dumps with TIME_OUT in production. How do you approach it?

Read the dump in ST22 to find where the program was running, then reproduce the case with a similar data volume. Check for expensive database access or loops, and consider running heavy processing as a background job, which has a longer time limit.

### Your BAdI implementation is not being called. What do you check?

Check that the implementation is active, that it belongs to the right BAdI and filter values, that the enhancement spot is the one the standard code actually calls, and set a breakpoint at the call to confirm the code path.

### A report returns every record in a table unexpectedly. What could cause it?

A common cause is FOR ALL ENTRIES with an empty driver table, which ignores that condition and reads all rows. Check that the internal table is filled before the SELECT, and debug to confirm the values.

## How to prepare for an SAP ABAP interview

Write small programs every day and practise explaining them aloud. Keep a short portfolio: one report with ALV, one enhancement and one class. If you are comparing ABAP with functional or administration roles, read [which SAP module to choose](/blog/which-sap-module-to-choose) or [check which SAP module suits you](/sap-module-finder) with our free quiz.

Our [SAP ABAP course](/courses/sap-abap) runs about 15 weeks across 11 modules, from ABAP fundamentals, reports and dialog programming through enhancements, object-oriented ABAP, function modules, BAPIs and RFCs, and data transfer, to Fiori/UI5 and OData basics and debugging and performance tuning. It does not cover RAP, CDS views or ABAP Cloud; those are sensible next steps using SAP's free learning resources. Classes run live online for students anywhere and in our [Pune classroom](/sap-course-in-pune). Compare all tracks on the [courses page](/courses). Our course certificate is not an SAP certification; SAP runs its own exams separately.

42X Academy is an independent training provider and is not affiliated with SAP SE.

## Next step

If you want to practise these questions with a mentor reviewing your code, [book a free session](/contact?intent=demo&src=blog-sap-abap-interview-questions-body). We will look at your background and help you plan your ABAP learning.
