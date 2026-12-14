---
author: 42X Academy Team
slug: sap-p2p-process-with-tcodes
seoTitle: "SAP P2P Process Step by Step with T-codes | 42X Academy"
description: "The SAP procure-to-pay (P2P) process step by step in S/4HANA: purchase requisition, PO, goods receipt, invoice and payment, with T-codes and postings."
primaryKeyword: SAP P2P process
secondaryKeywords:
  - procure to pay process in SAP with tcodes
  - SAP P2P cycle steps
  - SAP MM P2P process S/4HANA
  - three-way match in SAP
  - GR/IR account in SAP
  - SAP MM tcodes for P2P
date: 2026-12-01T12:00:00.000+05:30
title: "SAP P2P Process Step by Step: Procure-to-Pay with T-codes in S/4HANA"
intro: "The SAP P2P (procure-to-pay) process is the chain of steps a company follows to buy goods or services and pay for them: purchase requisition, purchase order, goods receipt, invoice verification and payment. This walkthrough explains each step in SAP S/4HANA, the transaction codes and Fiori apps used, the accounting entries behind them and the problems that come up most often, so you can follow a purchase from request to payment."
faqs:
  - question: "What are the steps of the P2P process in SAP?"
    answer: "The core steps are: create a purchase requisition (ME51N), choose a source of supply, create a purchase order (ME21N), post the goods receipt (MIGO, movement type 101), verify the supplier invoice (MIRO) and pay the supplier, usually with the automatic payment run (F110). Some companies add quotation steps and approval workflows."
  - question: "What is three-way match in SAP?"
    answer: "Three-way match compares the purchase order, the goods receipt and the supplier invoice. When you post an invoice in MIRO, SAP proposes quantities and prices from the PO and goods receipt. If the invoice differs beyond the tolerances configured, it can be blocked for payment until someone reviews it."
  - question: "What is the GR/IR account in SAP?"
    answer: "GR/IR (goods receipt/invoice receipt) is a clearing account. The goods receipt credits it and the invoice debits it, so it balances when both have been posted for the same quantity and value. Open GR/IR balances show goods received but not invoiced, or invoiced but not received."
  - question: "Which module handles P2P in SAP?"
    answer: "SAP MM (Materials Management) handles purchasing, goods receipt and invoice verification. The payment step belongs to Financial Accounting (FI). Because P2P crosses both, MM consultants need to understand the accounting entries their processes create."
  - question: "Is ME21N still used in S/4HANA?"
    answer: "Yes. Classic transactions such as ME21N, MIGO and MIRO still work in SAP S/4HANA through SAP GUI, and many companies also use Fiori apps such as Manage Purchase Orders. One notable change is supplier master data, which in S/4HANA is maintained as a business partner (transaction BP)."
cta:
  heading: "Run the full P2P cycle yourself"
  text: "Book a free session to see how our SAP MM track runs procure-to-pay hands-on, ending in a live P2P capstone. Live online from anywhere, or in class on J.M. Road, Pune."
  buttons:
    - label: Book a free session
      url: https://42xacademy.com/contact?intent=demo&src=blog-sap-p2p-process-with-tcodes
    - label: View the SAP MM course
      url: https://42xacademy.com/courses/sap-mm
---
## The SAP P2P process at a glance

The SAP P2P process runs from the moment someone needs something to the moment the supplier is paid. In SAP S/4HANA most steps sit in Materials Management (MM), with the final payment in Financial Accounting (FI). The table below is the map; each step is explained after it.

| Step | What happens | Main T-code |
|---|---|---|
| 1. Purchase requisition | An internal request to buy | ME51N |
| 2. Source of supply | Choose the supplier and price | ME41, ME47, ME49 |
| 3. Purchase order | The order sent to the supplier | ME21N |
| 4. Goods receipt | Goods arrive and stock is posted | MIGO (101) |
| 5. Invoice verification | The supplier invoice is checked | MIRO |
| 6. Payment | The supplier is paid | F110 |

If you are learning MM, our [SAP MM course](/courses/sap-mm) runs this whole cycle hands-on and ends in a live P2P capstone.

## Master data behind P2P

Every P2P step reads master data, so most P2P problems start here. Three objects matter most: the material, the supplier and the purchasing info record.

- **Material master** (MM01 to create, MM02 to change, MM03 to display) holds what is bought, its units, purchasing group, valuation and plant data.
- **Supplier** is maintained as a **business partner** in S/4HANA (transaction BP). The older vendor master transactions, such as XK01 and MK01, were replaced by BP.
- **Purchasing info record** (ME11) stores the agreed price and terms between one supplier and one material, so they default into purchase orders.

Source lists (ME01) can restrict which suppliers may be used for a material. Interviewers often ask about this, so it is worth knowing.

The process also runs inside an organizational structure. Purchasing happens in a **purchasing organization**, by a **purchasing group** (the buyer or team), for a **plant** and **storage location**, and the accounting entries land in a **company code**. Getting these assignments right is a big part of MM configuration.

## Step 1: Purchase requisition (ME51N)

A purchase requisition is an internal request for goods or services. It is not sent to the supplier. A user creates it in ME51N, or materials requirements planning (MRP) creates it automatically when stock is short.

The requisition records the material, quantity, delivery date, plant and, often, the account assignment, such as a cost center for items that are consumed rather than stocked. ME52N changes a requisition and ME53N displays it. Depending on value or category, a release (approval) strategy may require someone to approve it, in ME54N, before it can become a purchase order.

## Step 2: Choosing a source of supply

Choosing a source means deciding which supplier to buy from and at what price. For routine purchases the source is often already defined in an info record, a contract or a source list. For new or high-value purchases, buyers may run a quotation process.

The classic quotation steps are: request for quotation (ME41), entering the quotations received (ME47) and comparing prices (ME49). Many companies now run sourcing in dedicated tools, but knowing these steps helps in interviews and on older processes.

For regular purchases, companies also use long-term agreements: **contracts** (ME31K), which fix prices or values over a period, and **scheduling agreements** (ME31L), which set delivery schedules over time. Purchase orders or delivery schedules then refer to them.

## Step 3: Purchase order (ME21N)

The purchase order (PO) is the formal order sent to the supplier. It commits the company to buy at the agreed price and terms. It is created in ME21N, usually with reference to a requisition, so data carries over and the requisition is closed.

The PO holds the supplier, material, quantity, price, delivery date, plant and storage location. ME22N changes it and ME23N displays it. In Fiori, buyers often use the Manage Purchase Orders app. If a release strategy applies, the PO must be approved, in ME29N for one PO or ME28 for many, before it can be output to the supplier or received against. ME2N, ME2M and ME2L list purchase orders by number, material and supplier.

## Step 4: Goods receipt (MIGO, movement type 101)

The goods receipt records that the goods have arrived. It is posted in MIGO against the purchase order, using movement type 101 for a standard receipt into stock. The Fiori equivalent is Post Goods Receipt for Purchasing Document. It increases stock and creates both a material document and an accounting document.

For stocked materials, the typical accounting entry is:

| Account | Debit / Credit | Why |
|---|---|---|
| Inventory (stock) account | Debit | Stock value increases |
| GR/IR clearing account | Credit | Goods received, invoice not yet posted |

The value posted depends on the material's price control. With moving average price (V), stock is valued at the purchase order price. With standard price (S), stock is valued at the standard price and any difference goes to a price difference account. Which G/L accounts are used is set in automatic account determination (transaction OBYC), through transaction keys such as BSX (inventory), WRX (GR/IR clearing) and PRD (price differences).

Mistakes are corrected with movements too: movement type 102 reverses a goods receipt, and 122 records a return delivery to the supplier. If the warehouse uses EWM, the receipt may be processed through an inbound delivery and putaway steps in EWM; see our guide to [SAP WM vs EWM](/blog/sap-wm-vs-ewm). MMBE shows stock for a material, and MB51 lists material documents.

### What about services?

Services, such as maintenance or consulting, have no goods receipt. Instead, the work performed is recorded on a **service entry sheet** against the purchase order, and its acceptance plays the role of the goods receipt in three-way match. Classic MM uses ML81N for this, and S/4HANA also offers Fiori apps for managing service entry sheets.

## Step 5: Invoice verification (MIRO)

Invoice verification checks the supplier's invoice against the purchase order and goods receipt before it is posted. This comparison is called three-way match. In MIRO, or the Fiori app Create Supplier Invoice, the user enters the invoice reference, and SAP proposes quantities and values from the PO and goods receipt.

When the invoice matches within the configured tolerances, posting it creates the supplier liability:

| Account | Debit / Credit | Why |
|---|---|---|
| GR/IR clearing account | Debit | Clears the goods receipt entry |
| Supplier (vendor) account | Credit | The amount owed to the supplier |

If quantities or prices differ beyond tolerance, the invoice can be posted but blocked for payment. Blocked invoices are reviewed and released in MRBR. Some companies skip manual invoice entry for trusted suppliers with evaluated receipt settlement (ERS), run in MRRL, which creates the invoice from the goods receipt.

An invoice can also be **parked** in MIR7, saved for someone else to check and post, and a posted invoice is cancelled with MR8M. Invoices with no purchase order, such as some utility bills, are posted directly in Financial Accounting with FB60, outside the three-way match.

## Step 6: Payment (F110)

Payment closes the cycle. It is part of Financial Accounting, not MM. Most companies pay suppliers with the automatic payment run, transaction F110, which selects due open items, applies the payment method and creates payment documents and files for the bank.

The payment clears the supplier's open item: the supplier account is debited and the bank (or bank clearing) account is credited. Invoices still blocked from Step 5 are not paid until they are released. One-off manual payments can be posted with F-53.

## Month-end: reconciling the GR/IR account

At month-end, finance and MM teams review the GR/IR clearing account. Open balances mean goods were received but not invoiced, or invoiced but not received. Matching entries are cleared automatically with F.13, small permanent differences can be written off with MR11, and S/4HANA also offers Fiori apps to monitor GR/IR reconciliation. A growing GR/IR balance is often the first sign of a broken P2P process.

## Common P2P problems and where to look

Most P2P issues fall into a few patterns. Knowing where to look is what support work and interviews are really about.

- **Cannot post goods receipt.** Check whether the PO is released, whether the item is marked as delivered or deleted, and whether the material is set up for the plant and storage location.
- **Invoice blocked for payment.** Check price and quantity differences against the PO and goods receipt, then review and release in MRBR if the difference is justified.
- **GR/IR account not clearing.** Compare goods receipts and invoices for the PO; a quantity or price difference, or a missing document, leaves a balance. Check the PO history first.
- **Wrong price on the PO.** Check the info record, contract and pricing conditions that defaulted the price.

## How P2P connects to the rest of SAP

P2P touches almost every other area: MRP creates requisitions, the warehouse receives the goods, finance pays the supplier and controlling sees the costs. Sales has a mirror-image process, order-to-cash, explained in our guide to [SAP MM vs SAP SD](/blog/sap-mm-vs-sap-sd).

If you are deciding which SAP area to learn, start with [which SAP module to choose](/blog/which-sap-module-to-choose), or [find out which SAP module fits you](/sap-module-finder) in about 2 minutes. If you plan to study from another city or country, see how to [learn SAP online](/blog/learn-sap-online).

Preparing for interviews? Our [SAP MM interview questions](/blog/sap-mm-interview-questions) cover P2P, movement types, valuation, MRP and real scenarios.

## Learning P2P with 42X Academy

Our [SAP MM course](/courses/sap-mm) runs about 16.5 weeks across 15 modules, including master data, procurement (P2P), inventory management, invoice verification, valuation and account determination, MRP, special procurement and integration, with ABAP debugging skills for MM consultants built in. It ends in a live P2P capstone. Classes run live online for students anywhere and in a classroom in Pune; see all tracks on the [courses page](/courses) or read about [SAP classes in Pune](/sap-course-in-pune). Our course certificate is not an SAP certification; SAP runs its own exams separately.

42X Academy is an independent training provider and is not affiliated with SAP SE.

## Next step

If you want to run the full P2P cycle yourself with a mentor, [book a free session](/contact?intent=demo&src=blog-sap-p2p-process-with-tcodes-body). We will look at your background and help you decide whether MM is the right track.
