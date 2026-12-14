---
author: 42X Academy Team
slug: sap-mm-interview-questions
seoTitle: "33 SAP MM Interview Questions & Answers 2026 | 42X Academy"
description: "33 SAP MM interview questions with clear answers: org structure, master data, procurement, inventory, invoice verification, valuation, MRP and scenarios."
primaryKeyword: SAP MM interview questions
secondaryKeywords:
  - SAP MM interview questions and answers
  - SAP MM fresher interview questions
  - SAP MM scenario based interview questions
  - SAP MM movement types for interviews
  - SAP MM T-codes for interviews
date: 2026-12-07T12:00:00.000+05:30
title: "33 SAP MM Interview Questions and Answers (Freshers to Experienced)"
intro: "SAP MM interview questions test whether you understand how a company buys, stores and pays for materials in SAP: the organisational structure, the master data behind every purchase, the procure-to-pay cycle, inventory movements, invoice verification and how stock is valued. This guide groups the questions interviewers ask most often by topic, with short answers to build on, followed by scenario questions where your approach matters more than a memorised answer."
faqs:
  - question: "How should a fresher prepare for an SAP MM interview?"
    answer: "Learn the procure-to-pay cycle until you can explain every step, its T-code and its accounting entry without notes. Then practise in a real system: create a purchase order, post a goods receipt and an invoice, and check the stock and the GR/IR account. Interviewers quickly spot answers learned only from lists."
  - question: "What are the most important SAP MM topics for interviews?"
    answer: "The organisational structure, material master and business partner, purchasing info records, the P2P cycle, movement types, invoice verification with three-way match, valuation and account determination, MRP and special procurement such as subcontracting and consignment. Experienced candidates are also asked about integration with finance, sales and the warehouse."
  - question: "Which SAP MM T-codes should I know for an interview?"
    answer: "At minimum: MM01 to MM03 for materials, BP for business partners, ME11 for info records, ME51N for purchase requisitions, ME21N for purchase orders, MIGO for goods movements, MIRO for invoices, MMBE for stock overview, MB51 for material documents and MD04 for the stock and requirements list."
  - question: "Is SAP MM easy or difficult to learn?"
    answer: "SAP MM is one of the more approachable SAP modules, because its processes (buying, receiving and paying) are familiar from everyday business. The challenge is the configuration and the links to finance, which take practice. Most learners find it manageable with regular hands-on work in a real system."
  - question: "What is SAP MM in simple words?"
    answer: "SAP MM (Materials Management) is the part of SAP that handles buying goods and services, receiving them into stock, tracking inventory and checking supplier invoices. It connects to finance for payments and valuation, to sales for availability, and to production and the warehouse."
cta:
  heading: "Practise MM in a real system"
  text: "Book a free session to see how our SAP MM course runs the full procure-to-pay cycle hands-on. Live online from anywhere, or in class on J.M. Road, Pune."
  buttons:
    - label: Book a free session
      url: https://42xacademy.com/contact?intent=demo&src=blog-sap-mm-interview-questions
    - label: View the SAP MM course
      url: https://42xacademy.com/courses/sap-mm
---
## How to use these SAP MM interview questions

Use these questions to check your understanding, not to memorise answers. Each answer is a short starting point. In an interview, add an example from a system you have worked in, and be ready for the follow-up "why?". If you are still learning, our [SAP MM course](/courses/sap-mm) covers each topic below with hands-on exercises.

Freshers should be comfortable with the first five sections. Experienced candidates should expect deeper questions on valuation, special procurement, integration and scenarios.

## SAP MM basics and organisational structure

Interviews usually open with what MM does and how a company is modelled in SAP. A clear picture of the organisational structure makes every later answer easier.

### What is SAP MM?

SAP Materials Management (MM) handles procurement, inventory and invoice verification: buying materials and services, receiving them into stock, tracking stock and checking supplier invoices before payment. It is tightly integrated with finance, sales, production and the warehouse.

### What is the organisational structure in SAP MM?

The main levels are the client (the whole SAP environment), the company code (a legal entity with its own accounts), the plant (a factory, warehouse or office), the storage location (a place where stock is kept within a plant), the purchasing organisation (the unit that negotiates with suppliers) and the purchasing group (the buyer or team responsible for a purchase).

### How can a purchasing organisation be assigned?

A purchasing organisation can be assigned to one company code, or left unassigned to buy across several company codes. It is assigned to the plants it buys for. This lets a company buy centrally for many plants, or locally for one.

## Master data questions

Master data questions check whether you understand what every purchase reads. Most real problems in MM start with master data.

### What is the material master and which views does it have?

The material master holds everything about a material, organised in views for different departments: basic data, purchasing, MRP, plant data and storage, sales and accounting. Data is maintained at different levels: some for the whole client, some per plant, some per storage location. It is created with MM01, changed with MM02 and displayed with MM03.

### What is a material type?

A material type groups materials with similar properties and controls which views can be maintained, number ranges and whether quantity and value are tracked. Common examples are ROH (raw materials), HALB (semi-finished products), FERT (finished products) and HAWA (trading goods).

### How are suppliers maintained in S/4HANA?

In SAP S/4HANA, suppliers are maintained as business partners with transaction BP, which replaced the older vendor master transactions such as XK01 and MK01. A business partner can carry several roles, such as supplier and customer.

### What is a purchasing info record?

A purchasing info record (ME11) stores the agreed price and terms between one supplier and one material, so they default into purchase orders. Info records exist for different procurement types, such as standard, subcontracting and consignment.

### What are a source list and a quota arrangement?

A source list (ME01) defines which suppliers may be used for a material in a plant, and for which period. A quota arrangement (MEQ1) splits requirements between several suppliers by percentage, for example 60% to one supplier and 40% to another.

## Procurement (procure-to-pay) questions

Procurement questions follow the cycle from need to payment. Be ready to name the document, the T-code and what happens next at each step. Our [SAP P2P process walkthrough](/blog/sap-p2p-process-with-tcodes) covers the full cycle with accounting entries.

### Describe the procure-to-pay cycle.

A purchase requisition (ME51N) records the need. A source of supply is chosen, sometimes through quotations. A purchase order (ME21N) is sent to the supplier. The goods receipt (MIGO, movement type 101) updates stock. Invoice verification (MIRO) checks the invoice against the order and receipt, and finance pays the supplier, usually with the automatic payment run (F110).

### What is the difference between a purchase requisition and a purchase order?

A purchase requisition is an internal request to buy, which is not sent to the supplier. A purchase order is the formal, legally binding order sent to the supplier with agreed prices and terms. A requisition is usually converted into a purchase order.

### What are outline agreements?

Outline agreements are long-term agreements with a supplier. A contract (ME31K) fixes a quantity or value over a period, and release orders refer to it. A scheduling agreement (ME31L) sets delivery dates and quantities over time through schedule lines.

### What is a release strategy?

A release strategy is an approval workflow for purchase requisitions or purchase orders, based on criteria such as value, plant or document type. A document must be released before it can be processed further. Purchase orders are released with ME29N, or ME28 for several at once.

### What are item categories in a purchase order?

The item category controls how an item is processed. Common ones are standard (blank), consignment (K), subcontracting (L), service (D), stock transfer (U) and third-party (S). Each changes whether a goods receipt and invoice are expected and how stock is handled.

### What are account assignment categories?

Account assignment categories define what a purchase is charged to when it is consumed rather than stocked. Common examples are K (cost center), A (asset), F (order) and P (project). They decide which accounting object must be entered in the purchase order.

## Inventory management questions

Inventory questions focus on goods movements and stock. Movement types come up in almost every MM interview.

### What is a movement type? Name some common ones.

A movement type is a three-digit key that controls how a goods movement updates stock and accounts. Common examples:

| Movement type | Meaning |
|---|---|
| 101 | Goods receipt for a purchase order |
| 102 | Reversal of a goods receipt |
| 122 | Return delivery to the supplier |
| 201 | Goods issue to a cost center |
| 261 | Goods issue to a production order |
| 301 | Transfer posting between plants |
| 311 | Transfer posting between storage locations |
| 551 | Scrapping |
| 561 | Initial stock entry |

### What are the stock types in inventory management?

Stock is held as unrestricted-use (available), quality inspection (being checked) or blocked (not usable). Transfer postings move stock between these types. MMBE shows a material's stock by plant, storage location and stock type.

### How does physical inventory work in SAP MM?

A physical inventory document is created (MI01), the count is entered (MI04) and differences are posted (MI07). Posting differences adjusts stock and creates accounting entries for the gain or loss.

## Invoice verification questions

Invoice verification is where MM meets finance. Interviewers expect you to explain matching, blocking and the GR/IR account clearly.

### What is three-way match?

Three-way match compares the purchase order, the goods receipt and the supplier invoice. In MIRO, SAP proposes quantities and prices from the order and receipt. If the invoice differs beyond the configured tolerances, it can be posted but blocked for payment.

### How are blocked invoices released?

Invoices blocked for price or quantity differences are reviewed and released with MRBR. Parked invoices (MIR7) are completed and posted later, and a posted invoice is cancelled with MR8M.

### What is evaluated receipt settlement (ERS)?

ERS creates the invoice automatically from the goods receipt and purchase order, without a paper invoice from the supplier. It is run with MRRL and is used with trusted suppliers where prices are agreed in advance.

## Valuation and account determination questions

These questions check whether you understand how stock movements create accounting entries, a common gap for fresher consultants.

### What is the difference between standard price and moving average price?

With standard price (S), stock is valued at a fixed price, and differences between the purchase price and the standard price go to a price difference account. With moving average price (V), the stock value follows actual purchase prices, so the average price changes with each receipt.

### What is automatic account determination?

Automatic account determination (OBYC) finds the G/L accounts for each goods movement and invoice. It uses transaction keys such as BSX (inventory), WRX (GR/IR clearing), PRD (price differences) and GBB (offsetting entries such as consumption), together with the valuation class of the material.

### What is split valuation?

Split valuation lets one material be valued at different prices within one plant, for example by batch or origin, such as goods bought locally versus imported. Each valuation type has its own price and stock value.

## MRP questions

MRP (materials requirements planning) questions are common for MM roles in manufacturing companies.

### What does MRP do?

MRP checks requirements and stock, and creates procurement proposals such as purchase requisitions or planned orders when stock will fall short. The stock and requirements list (MD04) shows the result for a material. In S/4HANA, MRP Live (MD01N) runs the planning faster on SAP HANA.

### What is the difference between MRP and reorder point planning?

MRP plans from requirements such as sales orders and forecasts. Reorder point planning triggers procurement when stock falls below a set level. The MRP type in the material master (for example PD for MRP or VB for reorder point) decides which applies.

### What are lot sizing procedures?

Lot sizing decides how much to order. Common procedures are lot-for-lot (EX, exactly the shortage), fixed lot size (FX) and replenish to maximum stock level (HB).

## Special procurement questions

Special procurement questions separate experienced candidates from freshers. Focus on who owns the stock and how it moves.

### What is subcontracting?

In subcontracting, the company sends components to a supplier, who processes them and returns a finished product. Components are provided to the supplier with movement type 541, and the goods receipt of the finished product consumes them. The purchase order uses item category L.

### What is consignment?

In consignment, the supplier's stock is kept at the company's premises but still belongs to the supplier. The company pays only when it withdraws stock for its own use, and the liability is settled with MRKO.

### What is a stock transport order?

A stock transport order moves stock between plants using a purchasing document, which gives better tracking than a simple transfer posting. It can be done in one step or two steps, with or without a delivery, and can include billing between company codes.

## Scenario-based SAP MM interview questions

Scenario questions have no single right answer. Explain what you check first, which documents and reports you use, and how you confirm the fix.

### A goods receipt cannot be posted for a purchase order. What do you check?

Check whether the purchase order is released, whether the item is marked as delivered or deleted, whether the material is extended to that plant and storage location, and whether the posting period is open.

### An invoice is blocked for payment. How do you investigate?

Compare the invoice with the purchase order and goods receipt in the PO history to find the price or quantity difference. If the difference is justified, release it in MRBR; if not, contact the supplier for a corrected invoice.

### The GR/IR account is not clearing at month-end. Where do you start?

Compare goods receipts and invoices for the open purchase orders. A quantity or price difference, a missing invoice or a missing goods receipt leaves a balance. Matching entries are cleared with F.13, and small permanent differences can be cleared with MR11.

### MRP is not creating purchase requisitions for a material. Why?

Check the MRP type and MRP views in the material master, the planning settings for the plant, whether the material has requirements and whether existing stock or open orders already cover them. MD04 shows what MRP sees.

## How to prepare for an SAP MM interview

Explain the P2P cycle and the main movement types aloud until you can do it without notes. Then practise in a real system: post documents, check stock and trace the accounting entries. If you are deciding between modules, read [SAP MM vs SAP SD](/blog/sap-mm-vs-sap-sd) or [which SAP module to choose](/blog/which-sap-module-to-choose), or let the free [SAP module finder quiz](/sap-module-finder) compare them for you.

Our [SAP MM course](/courses/sap-mm) runs about 16.5 weeks across 15 modules, including master data, procurement (P2P), inventory management, invoice verification, valuation and account determination, MRP, special procurement and integration, with ABAP debugging skills for MM consultants built in. Classes run live online for students anywhere and in our [Pune classroom](/sap-course-in-pune). Compare all tracks on the [courses page](/courses). Our course certificate is not an SAP certification; SAP runs its own exams separately.

42X Academy is an independent training provider and is not affiliated with SAP SE.

## Next step

If you want to practise these questions in a real system with a mentor, [book a free session](/contact?intent=demo&src=blog-sap-mm-interview-questions-body). We will look at your background and tell you honestly whether MM is a good fit.
