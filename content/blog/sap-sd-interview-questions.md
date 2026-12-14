---
author: 42X Academy Team
slug: sap-sd-interview-questions
seoTitle: "28 SAP SD Interview Questions & Answers 2026 | 42X Academy"
description: "28 SAP SD interview questions with answers: org structure, sales documents, pricing, availability, credit, shipping, billing and real scenarios."
primaryKeyword: SAP SD interview questions
secondaryKeywords:
  - SAP SD interview questions and answers
  - SAP SD interview questions for freshers
  - SAP SD scenario based interview questions
  - order to cash in SAP
  - SAP SD pricing procedure
date: 2026-12-07T15:30:00.000+05:30
title: "28 SAP SD Interview Questions and Answers (Freshers to Experienced)"
intro: "SAP SD interview questions test whether you understand how a company sells in SAP: the sales organisation, customer and pricing data, the order-to-cash cycle from quotation to billing, the availability and credit checks that can stop an order, and how sales connects to stock and finance. This guide groups the questions interviewers ask most often by topic, with short answers to build on, followed by scenario questions where your approach matters more than a memorised answer."
faqs:
  - question: "How should a fresher prepare for an SAP SD interview?"
    answer: "Learn the order-to-cash cycle until you can explain each document, its T-code and what it updates, without notes. Then practise in a real system: create a sales order, delivery and invoice, and follow the stock and accounting entries. Interviewers quickly spot answers learned only from lists."
  - question: "What are the most important SAP SD topics for interviews?"
    answer: "The sales organisational structure, customer master and condition records, sales document and item categories, copy control, pricing and the condition technique, availability check, credit management, shipping, billing and special processes such as returns, consignment and third-party sales."
  - question: "Which SAP SD T-codes should I know for an interview?"
    answer: "At minimum: BP for customers, VA01 to VA03 for sales orders, VA21 for quotations, VL01N for deliveries, VF01 for billing, VF04 for the billing due list, VK11 for condition records and VKOA for revenue account determination."
  - question: "What is order to cash in SAP SD?"
    answer: "Order to cash (O2C) is the sales cycle from customer enquiry to payment: quotation, sales order, delivery with picking and goods issue, billing, and payment in finance. SAP SD handles every step except the final payment, which is posted in financial accounting."
  - question: "Is SAP SD a good choice for commerce graduates?"
    answer: "It often is, because SD builds on business knowledge: customers, pricing, invoicing and revenue. Commerce graduates with an interest in sales or billing processes usually find SD easier to relate to than technical tracks."
cta:
  heading: "Practise SD in a real system"
  text: "Book a free session to see how our SAP SD course runs the full order-to-cash cycle hands-on. Live online from anywhere, or in class on J.M. Road, Pune."
  buttons:
    - label: Book a free session
      url: https://42xacademy.com/contact?intent=demo&src=blog-sap-sd-interview-questions
    - label: View the SAP SD course
      url: https://42xacademy.com/courses/sap-sd
---
## How to use these SAP SD interview questions

Use these questions to check your understanding, not to memorise answers. Each answer is a short starting point. In an interview, add an example from a system you have worked in, and be ready for "why?". If you are still learning, our [SAP SD course](/courses/sap-sd) covers each topic below with hands-on exercises.

Freshers should be comfortable with the first five sections. Experienced candidates should expect deeper questions on pricing, credit, special processes and scenarios.

## SAP SD basics and organisational structure

Interviews usually open with what SD does and how a company's sales side is modelled. A clear picture of the sales area makes later answers easier.

### What is SAP SD?

SAP Sales and Distribution (SD) handles the selling side of a business: quotations, sales orders, pricing, delivery, shipping and billing. It is closely integrated with materials management for stock, finance for revenue and receivables, and production for make-to-order products.

### What is a sales area?

A sales area is the combination of a sales organisation (the unit responsible for selling), a distribution channel (how products reach customers, such as wholesale or direct) and a division (a product line). Customer data, pricing and sales documents are maintained per sales area.

### What is a shipping point and how is it determined?

A shipping point is the place that handles deliveries, such as a dock or dispatch area, assigned to a plant. It is determined from the shipping condition (from the customer or sales document), the loading group (from the material) and the delivering plant.

## Master data questions

Master data questions check what every sales document reads. Many SD problems start with missing or wrong master data.

### How are customers maintained in S/4HANA?

In SAP S/4HANA, customers are maintained as business partners with transaction BP, which replaced the older customer master transactions. A customer has general data, company code data for finance and sales area data for sales.

### What is a customer-material info record?

A customer-material info record stores the customer's own number and description for a material, and customer-specific delivery details. It lets a sales order be entered with the customer's material number.

### What are condition records?

Condition records hold the actual values used in pricing, such as a price, discount or surcharge for a customer and material. They are created with VK11 and have a validity period, so prices can change over time.

## Sales document questions

These questions cover how a sales document is controlled. Document types, item categories and copy control come up often.

### Name some common sales document types.

Common examples are OR (standard order), QT (quotation), RE (returns), CR (credit memo request), DR (debit memo request), CS (cash sale) and RO (rush order). The document type controls numbering, which items are allowed and what happens next.

### How is the item category determined?

The item category is determined from the sales document type, the item category group of the material, the usage and the higher-level item category. For example, a standard item in a standard order is usually TAN.

### What is a schedule line category?

A schedule line category controls delivery-related behaviour for an item, such as whether requirements are passed to MRP and whether a delivery is allowed. For example, CP passes requirements to MRP, while CN does not.

### What is copy control?

Copy control defines how data flows from one document to the next, such as from quotation to order, order to delivery or delivery to billing. It is maintained in VTAA (order to order), VTLA (order to delivery), VTFL (delivery to billing) and VTFA (order to billing).

## Order-to-cash questions

The order-to-cash cycle is the centre of SD. Be ready to walk through it as one continuous story.

### Describe the order-to-cash cycle in SAP.

An enquiry (VA11) and quotation (VA21) may come first. The sales order (VA01) records what the customer wants. A delivery (VL01N) is created, goods are picked and packed, and post goods issue (PGI) reduces stock. Billing (VF01) creates the invoice and posts revenue and the customer receivable, and finance records the payment.

### What happens when you post goods issue?

Post goods issue reduces stock in materials management, using movement type 601 for a standard delivery, and posts the cost of goods sold in finance. After PGI, the delivery is ready for billing.

## Pricing questions

Pricing questions are almost certain in an SD interview. Focus on the condition technique.

### What is the condition technique?

The condition technique is how SAP finds prices, discounts and surcharges. A pricing procedure lists condition types in order. Each condition type has an access sequence, which searches condition tables from most specific to most general until it finds a valid condition record.

### How is the pricing procedure determined?

The pricing procedure is determined from the sales area, the document pricing procedure (from the sales document type) and the customer pricing procedure (from the customer master). This assignment is maintained in OVKK.

### What does the pricing analysis in a sales order show?

The pricing analysis shows, for each condition type, which access steps were checked and whether a condition record was found. It is the first place to look when a price in an order is wrong or missing.

## Availability check and credit management questions

These checks can stop an order, so interviewers ask how they work and how to resolve a block.

### What is the availability check?

The availability check (ATP, available to promise) confirms whether the ordered quantity can be delivered on the requested date, considering stock, receipts and other requirements. It is controlled by the checking group (from the material) and the checking rule. S/4HANA offers advanced ATP (aATP) with more options, such as product allocation and backorder processing.

### How does credit management work in S/4HANA?

In SAP S/4HANA, credit management uses SAP Credit Management, which replaces the classic SD credit management. A customer's credit limit and exposure are checked when an order is created or changed, and orders that exceed the limit are blocked until someone reviews and releases them.

## Shipping and billing questions

Shipping and billing questions connect SD to the warehouse and to finance.

### Name common billing types.

Common billing types are F2 (invoice), G2 (credit memo), L2 (debit memo) and S1 (cancellation of an invoice). A billing document is cancelled with VF11.

### What is the billing due list?

The billing due list (VF04) shows all deliveries and orders that are ready to be billed, so they can be billed together, for example in a nightly job.

### What is revenue account determination?

Revenue account determination (VKOA) decides which G/L accounts revenue, discounts and other conditions post to when an invoice is released to accounting. It uses criteria such as the chart of accounts, sales organisation, customer and material account assignment groups and the account key from the pricing procedure.

## Special process questions

Special processes separate experienced candidates from freshers. Focus on how stock and billing differ from a standard sale.

### What is third-party sales?

In third-party sales, the company sells goods that a supplier ships directly to the customer. The sales order item (item category TAS) creates a purchase requisition automatically, and the company bills the customer after the supplier's invoice or delivery is recorded.

### How does consignment work in SD?

In SD consignment, the company's stock is kept at the customer's site but still belongs to the company. There are four steps: consignment fill-up (KB) to send stock, consignment issue (KE) when the customer uses it and is billed, consignment pick-up (KA) to take stock back, and consignment return (KR) for returns.

### How are customer returns processed?

A returns order (document type RE) records the return, a returns delivery brings the goods back into stock, and a credit memo is issued to the customer, often with reference to the original invoice.

### What is the difference between a cash sale and a rush order?

In a cash sale (CS), the customer pays and takes the goods immediately; the delivery is created at once and an invoice is printed. In a rush order (RO), the delivery is created as soon as the order is saved, but billing happens later as normal.

## Scenario-based SAP SD interview questions

Scenario questions have no single right answer. Explain what you check first, which documents and reports you use, and how you confirm the fix.

### A sales order cannot be delivered. What do you check?

Check whether the order has a delivery block or credit block, whether the schedule lines are confirmed by the availability check, whether a shipping point was determined, and whether the item category and schedule line category allow delivery.

### The price in a sales order is wrong. How do you investigate?

Open the pricing analysis for the item, see which condition records were found or missed, and check their validity dates and key fields. Then confirm the pricing procedure determination for that sales area and customer.

### An invoice was created but not released to accounting. Why?

Check the billing document's accounting status and error log. A common cause is revenue account determination (VKOA) not finding a G/L account for the combination of keys; other causes include missing customer data or a closed posting period.

### A customer's orders are all blocked. What do you do?

Check the customer's credit limit and current exposure in credit management, and whether recent orders or open invoices pushed it over the limit. After review, release the blocked orders or work with finance to adjust the limit.

## How to prepare for an SAP SD interview

Explain the order-to-cash cycle aloud until you can do it without notes, then practise in a real system: create documents, check pricing analysis and follow the accounting entries. If you are choosing between sales and purchasing, read [SAP MM vs SAP SD](/blog/sap-mm-vs-sap-sd), and see our [SAP MM interview questions](/blog/sap-mm-interview-questions) for the buying side.

Our [SAP SD course](/courses/sap-sd) runs about 14.5 weeks across 14 modules, from SD basics and enterprise structure, master data and sales document processing through pricing and the condition technique, ATP and credit management, shipping and delivery, billing, returns and special order types, to integration, with ABAP debugging skills for SD consultants built in. Classes run live online for students anywhere and in our [Pune classroom](/sap-course-in-pune). Not sure SD is right for you? Take the free [SAP module finder quiz](/sap-module-finder), read [which SAP module to choose](/blog/which-sap-module-to-choose) or compare all [courses](/courses). Our course certificate is not an SAP certification; SAP runs its own exams separately.

42X Academy is an independent training provider and is not affiliated with SAP SE.

## Next step

If you want to practise these questions in a real system with a mentor, [book a free session](/contact?intent=demo&src=blog-sap-sd-interview-questions-body). We will look at your background and tell you honestly whether SD is a good fit.
