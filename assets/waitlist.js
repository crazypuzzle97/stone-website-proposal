/* A working model of one flow: a place opens, the waitlist is sorted, the chef approves the offer.
   All households are invented and nothing leaves the page. */
{
  const $ = id => document.getElementById(id);
  const homes = [
    { n: 'The Alvarez household', p: 4, a: 'Tanglewood', days: ['Tue', 'Thu'], m: 6, w: 14, note: 'one tree-nut allergy' },
    { n: 'The Whitfield household', p: 2, a: 'River Oaks', days: ['Wed', 'Thu', 'Fri'], m: 4, w: 9, note: 'low-carb' },
    { n: 'The Okafor household', p: 5, a: 'Bunker Hill Village', days: ['Tue', 'Fri', 'Sat'], m: 11, w: 11, note: 'vegetarian teenager' },
    { n: 'The Lindqvist household', p: 3, a: 'West University Place', days: ['Thu', 'Sun'], m: 5, w: 5, note: 'gluten-free' },
    { n: 'The Romano household', p: 6, a: 'Outside Houston', days: ['Thu', 'Fri', 'Sat'], m: 29, w: 17, note: 'loves Modern Mexican' },
    { n: 'The Desai household', p: 2, a: 'Afton Oaks', days: ['Wed', 'Sat', 'Sun'], m: 3, w: 8, note: 'vegetarian' }
  ];
  const full = { Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
  const cost = p => p < 3 ? 440 : p < 5 ? 605 : 770;
  const travel = m => m <= 15 ? 0 : m <= 25 ? 35 : m <= 40 ? 60 : 90;
  let day = 'Thu', at = 0, step = 'review', passed = new Set();

  const list = () => [...homes].sort((x, y) =>
    y.days.includes(day) - x.days.includes(day) || (x.m > 15) - (y.m > 15) || y.w - x.w);

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const btn = (text, cls, fn) => { const b = el('button', 'btn ' + cls, text); b.type = 'button'; b.onclick = fn; return b; };
  const go = s => { step = s; draw(); };

  function draw() {
    const l = list(), can = l.filter(h => h.days.includes(day)), h = can[at];
    $('rows').replaceChildren(...l.map(x => {
      const ok = x.days.includes(day), now = x === h, li = el('li', now ? 'now' : ok && !passed.has(x) ? '' : 'off');
      const box = el('div');
      box.append(el('b', '', x.n), el('p', '', `${x.p} people, ${x.a}, ${x.m} miles, ${x.note}. Waiting ${x.w} weeks.`));
      const st = !ok ? `Not free ${day}` : passed.has(x) ? 'Stays on the list' : now ? (step === 'yes' ? 'Said yes' : step === 'sent' ? 'Offer sent' : 'Best match') : 'Next in line';
      li.append(box, el('span', 'st', st));
      return li;
    }));

    const s = $('scr'), acts = el('div', 'acts');
    s.replaceChildren();
    if (!h) {
      s.append(el('h3', '', `Nobody else can do ${full[day]}`), el('p', '', 'The place goes back on your website as open, so new visitors can ask for it.'));
      acts.append(btn('Start again', '', reset));
      s.append(acts);
      return;
    }
    const fee = travel(h.m), total = cost(h.p) + fee;
    if (step === 'review') {
      s.append(el('h3', '', `${full[day]} is free. Offer it to ${h.n.replace('The ', 'the ')}?`),
        el('div', 'msg', `Hello! A ${full[day]} place has opened for weekly meal prep, and your household came to mind.\n\nFor ${h.p} people, sessions start at $${cost(h.p)} with groceries included${fee ? `, plus $${fee} travel` : ''}. I’ve kept your notes (${h.note}).\n\nI can hold the place for you for 24 hours. Shall we talk?\nChef Iliana`));
      acts.append(btn('Approve and send', '', () => go('sent')), btn('Skip them', 'quiet', next));
    } else if (step === 'sent') {
      s.append(el('h3', '', 'Offer sent. The place is held.'), el('p', '', 'If there’s no answer in 24 hours, the next household comes to you for approval. Choose what happens.'));
      acts.append(btn('They say yes', '', () => go('yes')), btn('No answer', 'quiet', next));
    } else {
      s.append(el('h3', '', 'They said yes. Ready for you:'),
        el('div', 'msg', `Intake form: filled in, waiting for them to confirm\nProposal draft: $${cost(h.p)}${fee ? ` + $${fee} travel = $${total}` : ''} per session\nTo check first: ${h.note}\nCall: Cal.com link sent\nWebsite: back to “fully booked” on every page`));
      s.append(el('p', '', 'What’s left is the part only you can do: the first menu.'));
      acts.append(btn('Try another day', '', reset));
    }
    s.append(acts);
  }
  function next() { const can = list().filter(h => h.days.includes(day)); passed.add(can[at]); at++; go('review'); }
  function reset() { at = 0; passed = new Set(); go('review'); }

  $('days').innerHTML = Object.keys(full).map(d => `<label><input type="radio" name="day" value="${d}"${d === day ? ' checked' : ''}><span>${full[d]}</span></label>`).join('');
  $('days').addEventListener('change', e => { day = e.target.value; reset(); });
  draw();
}
