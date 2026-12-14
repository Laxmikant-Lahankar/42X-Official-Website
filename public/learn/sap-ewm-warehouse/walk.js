// Content and wiring for the EWM warehouse walk. The scroll engine (scrub-engine.js)
// is the unmodified oso95/scroll-world engine; everything specific to us is here.
(() => {
  const base = '/learn/sap-ewm-warehouse/';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const steps = [
    { name: 'Warehouse number', value: '42X1',
      eyebrow: 'Warehouse number', title: 'Walk the warehouse. Build the blueprint.',
      body: 'An EWM blueprint describes a real building in SAP terms. Everything starts as a line drawing and turns solid once you define it. First comes the warehouse number, one code for the whole site.',
      ask: 'One warehouse number for the site, or one per building?',
      sap: 'Customizing, linked to the plant and storage location in S/4HANA' },
    { name: 'Doors and staging', value: 'GR01 to GR04',
      eyebrow: 'Doors and staging areas', title: 'Goods arrive at a door, then wait in staging',
      body: 'Each dock is a warehouse door. Unloaded pallets wait in a staging area, which EWM treats as a storage section inside its own storage type.',
      ask: 'Does each door have its own staging area, or do doors share one?',
      sap: 'Customizing: Master Data, Warehouse Door and Staging Areas' },
    { name: 'Work center', value: 'WC01',
      eyebrow: 'Work center', title: 'Mixed pallets stop here first',
      body: 'At a work center, people split a mixed pallet into separate handling units before putaway. Packing and quality inspection use work centers too.',
      ask: 'Which goods must stop here, and which go straight to a bin?',
      sap: 'Customizing: Master Data, Work Center. /SCWM/DCONS to deconsolidate, /SCWM/PACK to pack' },
    { name: 'Storage types', value: '0010, 0020, 0030',
      eyebrow: 'Storage types and sections', title: 'Different storage, different rules',
      body: 'High rack, bulk and shelving store goods in different ways, so each becomes a storage type with its own putaway and picking rules. Sections divide a type, for example into fast and slow movers.',
      ask: 'Which products belong in each type, and where do they go when it is full?',
      sap: 'Customizing: Master Data, Define Storage Type and Define Storage Section' },
    { name: 'Storage bin', value: '01-13-2',
      eyebrow: 'Storage bin', title: 'The exact address of every pallet',
      body: 'A bin is the smallest location you can address. Read 01-13-2 as aisle 01, stack 13, level 2. One naming pattern lets you generate thousands of bins at once.',
      ask: 'What can each bin hold? Think size, weight and mixed products.',
      sap: '/SCWM/LS01 creates one bin, /SCWM/LS10 generates many' },
    { name: 'Activity area', value: 'PICK', inTable: 'Activity area PICK, resource FL-01',
      eyebrow: 'Activity area, queue and resource', title: 'Now give the work to someone',
      body: 'An activity area is a logical group of bins for work such as putaway, picking or counting. Warehouse orders wait in a queue, and a resource takes the next one. Here that is forklift FL‑01.',
      ask: 'Who works in which area, and with which equipment?',
      sap: 'Customizing for activity areas and queues. /SCWM/SBST sorts the bins, /SCWM/RSRC maintains resources' },
    { name: 'Goods issue', value: 'GI01 to GI04',
      eyebrow: 'Goods issue', title: 'The way out uses the same parts',
      body: 'Bin, work center, staging area, door: the same kinds of component, in reverse. Goods issue is posted when the goods leave, and your blueprint is complete.',
      ask: 'Do inbound and outbound share doors, or stay apart?',
      sap: 'Doors as above. Outbound delivery orders are in /SCWM/PRDO',
      cta: { primary: { label: 'See blueprint', href: '#blueprint' }, secondary: { label: 'SAP EWM course', href: '/courses/sap-ewm' } } },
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
    [['In our warehouse', s.inTable || s.value], ['Ask the business', s.ask], ['Where it lives in SAP', s.sap]].forEach(([l, v]) => { const td = el('td', '', v); td.dataset.l = l; tr.append(td); });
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
