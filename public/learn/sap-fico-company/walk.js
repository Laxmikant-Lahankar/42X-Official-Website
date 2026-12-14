// Content and wiring for the FICO company walk. The scroll engine (scrub-engine.js)
// is the unmodified oso95/scroll-world engine; everything specific to us is here.
(() => {
  const base = '/learn/sap-fico-company/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // One worked example runs through the walk: buy for 1,00,000, sell for 1,50,000,
  // both plus 18% GST, then both are settled through the bank. The boards in the
  // film show the same figures, so change them together (tools/ewm-warehouse-walk/fico.js).
  const steps = [
    { name: 'Company code', value: '42X1',
      eyebrow: 'Company code', title: 'Walk the company. Build its books.',
      body: 'An SAP finance blueprint describes a real business in accounting terms. Everything starts as a line drawing and turns solid once you define it. First comes the company code. It usually stands for one legal entity, with its own balance sheet and P&L.',
      ask: 'Which legal entities need their own books?',
      sap: 'OX02 creates it. OBY6 sets its chart of accounts and fiscal year variant, such as V3 for April to March' },
    { name: 'General ledger', value: 'Chart 42XA',
      eyebrow: 'General ledger', title: 'Every posting lands in an account',
      body: 'The chart of accounts lists the ledger accounts a company can use: assets, liabilities, equity, income and expenses. In S/4HANA, cost elements are G/L accounts too.',
      ask: 'One chart for the whole group, or local charts as well?',
      sap: 'OB13 for the chart of accounts, FS00 for each G/L account' },
    { name: 'Payables', value: '₹1,18,000 owed', inTable: 'Vendor invoice: ₹1,00,000 plus ₹18,000 GST',
      eyebrow: 'Accounts payable', title: 'A supplier sends a bill',
      body: 'You buy services for ₹1,00,000 plus 18% GST. SAP debits the expense and input GST, and credits the vendor ₹1,18,000. The vendor’s reconciliation account keeps the general ledger in step.',
      ask: 'Who approves invoices, and which ones need TDS?',
      sap: 'BP for the vendor, FB60 for an invoice without a purchase order, MIRO for one with' },
    { name: 'Receivables', value: '₹1,77,000 due', inTable: 'Customer invoice: ₹1,50,000 plus ₹27,000 GST',
      eyebrow: 'Accounts receivable', title: 'You send a bill of your own',
      body: 'You sell services for ₹1,50,000 plus 18% GST. SAP debits the customer ₹1,77,000, and credits revenue and output GST. If the customer pays late, dunning sends the reminders.',
      ask: 'What payment terms do customers get, and when do reminders start?',
      sap: 'BP for the customer, FB70 for an invoice without a sales order, F150 for dunning' },
    { name: 'House bank', value: 'HB01',
      eyebrow: 'House bank', title: 'Both bills get paid',
      body: 'A house bank is a bank your company uses, set up in SAP. The payment program pays the vendor invoices that are due. Your customer pays into the bank too, and the bank statement shows what really moved.',
      ask: 'Which account pays which invoices, and in what format do statements arrive?',
      sap: 'FI12_HBANK for the house bank, the Manage Bank Accounts app for its accounts, F110 to pay vendors, F-28 to post a customer payment, FF_5 to import a statement' },
    { name: 'Cost centres', value: '1000 to 4000', inTable: 'Cost centres 1000, 2000, 3000 and 4000',
      eyebrow: 'Cost centres', title: 'Now ask who spent it',
      body: 'The ledger shows that ₹1,00,000 was spent. Controlling shows which departments spent it, through their cost centres. In S/4HANA, one journal entry holds both answers.',
      ask: 'Who is responsible for each department’s costs?',
      sap: 'OKKP for the controlling area, OKEON for the cost centre hierarchy, KS01 to create a cost centre' },
    { name: 'Period close', value: 'Period 09, December', inTable: 'Period 09 (December, with an April start)',
      eyebrow: 'Period-end close', title: 'Close the month. Read the result.',
      body: 'Accountants post depreciation, value foreign currency, clear goods receipts against invoices and lock the period. With only our two bills posted, profit is ₹50,000 and both sides of the balance sheet agree.',
      ask: 'How many days do you get to close, and who signs off?',
      sap: 'AFAB for depreciation, FAGL_FCV for currency valuation, F.13 for GR/IR clearing, OB52 to lock the FI period, S_ALR_87012284 for the statements',
      cta: { primary: { label: 'See blueprint', href: '#blueprint' }, secondary: { label: 'SAP FICO course', href: '/courses/sap-fico' } } },
  ];

  const SCROLL = 2;             // screen-heights of scroll per component
  const world = document.getElementById('world');
  const pose = reduce ? 'mid' : 'in';   // with reduced motion the stills carry the walk

  mountScrollWorld(world, {
    nav: false, atmosphere: false, crossfade: 0.06, hint: 'Scroll to walk in', connectors: [],
    sections: steps.map((s, i) => ({
      label: s.name, eyebrow: s.eyebrow, title: s.title, body: s.body, cta: s.cta,
      accent: '#00b4ff', scroll: SCROLL, linger: 0.45,
      clip: `${base}vid/leg${i + 1}.mp4`, clipMobile: `${base}vid/leg${i + 1}-m.mp4`,
      still: `${base}img/leg${i + 1}-${pose}.webp`, stillMobile: `${base}img/leg${i + 1}-${pose}-m.webp`,
    })),
  });

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

  // workshop question on each copy card
  const copies = [...world.querySelectorAll('.sw-copy')];
  copies.forEach((c, i) => {
    const q = el('p', 'ask'); q.append(el('b', '', 'Ask the business'), steps[i].ask);
    c.insertBefore(q, c.querySelector('.sw-copy__cta'));
  });

  // blueprint panel + summary table
  const list = document.getElementById('bp-list'), rows = document.getElementById('bp-rows'), count = document.getElementById('bp-count');
  const dots = [...world.querySelectorAll('.sw-route__dot')];
  const items = steps.map((s, i) => {
    const li = el('li'), b = el('button'); b.type = 'button';
    b.innerHTML = '<i aria-hidden="true"><svg viewBox="0 0 12 12" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5 5 9l4.5-6"/></svg></i>';
    b.append(s.name, el('span', '', s.value));
    // The first copy greets at the very top, so jump there rather than mid-component.
    b.addEventListener('click', () => (i ? dots[i].click() : scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })));
    li.append(b); list.append(li);

    const tr = el('tr'), th = el('th', '', s.eyebrow); th.scope = 'row'; tr.append(th);
    [['In our company', s.inTable || s.value], ['Ask the business', s.ask], ['Where it lives in SAP', s.sap]].forEach(([l, v]) => { const td = el('td', '', v); td.dataset.l = l; tr.append(td); });
    rows.append(tr);
    return li;
  });

  // On phones the bar is a progress strip, not a menu.
  const small = matchMedia('(max-width: 860px)');
  const setSmall = () => { list.inert = small.matches; };
  small.addEventListener('change', setSmall); setSmall();

  const after = document.getElementById('blueprint'), bar = document.querySelector('.bp'), logo = document.querySelector('.logo');
  let queued = false, last = '';
  function sync() {
    queued = false;
    const p = scrollY / (SCROLL * innerHeight);
    const now = Math.min(steps.length - 1, Math.floor(p));
    const done = Math.min(steps.length, Math.floor(p + 0.55));
    // Nothing hidden, or covered by the blueprint table, may take keyboard focus.
    const top = after.getBoundingClientRect().top;
    copies.forEach((c) => { c.inert = Number(c.style.opacity) < 0.4 || top < innerHeight * 0.6; });
    bar.inert = top < innerHeight - 40; logo.inert = top < 60;
    const key = now + '/' + done; if (key === last) return; last = key;
    items.forEach((li, i) => {
      li.classList.toggle('done', i < done); li.classList.toggle('now', i === now);
      if (i === now) li.firstChild.setAttribute('aria-current', 'step'); else li.firstChild.removeAttribute('aria-current');
    });
    count.textContent = `${done} / ${steps.length}`;
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => requestAnimationFrame(sync)); } }, { passive: true });
  addEventListener('resize', sync);
  sync();

  document.getElementById('again').addEventListener('click', (e) => { e.preventDefault(); scrollTo({ top: 0, behavior: 'auto' }); });
})();
