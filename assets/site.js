/* Shared behaviour for the three designs. The form is a demonstration: it sends and stores nothing.
   Prices, guest numbers and notice periods are the ones published on chefilianastone.com. */
{
  const $ = id => document.getElementById(id);
  const all = q => [...document.querySelectorAll(q)];
  const spanish = document.documentElement.lang === 'es', t = (en, es) => spanish ? es : en;
  const { shelfSvg } = window.Fridge, week = window.Fridge.week.map(d => spanish ? { ...d, ...d.es } : d);
  const cost = n => n < 3 ? 440 : n < 5 ? 605 : 770;
  let people = 4;

  const here = location.pathname.includes('/complete/') ? 'complete' : location.pathname.split('/').pop().replace('.html', '');
  all('.strip a').forEach(a => { if (a.pathname.includes('/' + here)) a.setAttribute('aria-current', 'page'); });
  all('.menu a').forEach(a => a.addEventListener('click', () => { a.closest('details').open = false; }));

  // Sample week: the fridge in Bold and Balanced, a printed list in Classic
  if ($('week')) $('week').innerHTML = week.map(d => `<div><dt>${d.d}</dt><dd><b>${d.dish}</b><span>${d.say}</span></dd></div>`).join('');
  if ($('days5')) $('days5').innerHTML = week.map(d => `<li><span>${d.d}</span><b>${d.dish}</b><p>${d.say}</p></li>`).join('');
  if ($('shelves')) {
    $('shelves').innerHTML = week.map((d, i) => `<button type="button" class="shelf" data-i="${i}" aria-label="${d.d}, ${d.dish}"><span class="day">${d.d.slice(0, 3)}</span><span class="art"></span></button>`).join('');
    const pick = i => {
      all('.shelf').forEach((s, k) => s.setAttribute('aria-pressed', k === i));
      $('dish').textContent = week[i].dish;
      $('say').textContent = week[i].say;
    };
    $('shelves').addEventListener('click', e => { const s = e.target.closest('.shelf'); if (s) pick(+s.dataset.i); });
    pick(0);
  }
  const setPeople = n => {
    people = Math.min(6, Math.max(1, n));
    $('home').value = people;
    all('.shelf .art').forEach((a, i) => { a.innerHTML = shelfSvg(week[i], people, i + 3); });
    if ($('people')) {
      $('people').textContent = people;
      $('cost').textContent = '$' + cost(people);
      $('less').disabled = people === 1;
      $('more').disabled = people === 6;
    }
    glance();
  };

  // What a request of this kind costs and needs, from the published rules
  const size = [[], [6, 30], [15], [15], [10, 30], [15]]; // same order as the list in the form
  const kind = () => document.querySelector('input[name=kind]:checked').value;
  const say = d => d.toLocaleDateString(t('en-US', 'es-US'), { weekday: 'long', month: 'long', day: 'numeric' });
  const easter = y => { const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, m = (a + 11 * h + 22 * l) / 451 | 0, n = h + l - 7 * m + 114; return [n / 31 | 0, n % 31 + 1]; };
  const holiday = d => {
    const m = d.getMonth() + 1, n = d.getDate(), [em, ed] = easter(d.getFullYear());
    return m === 12 && n === 25 ? t('Christmas', 'Navidad') : m === 12 && n === 31 ? t('New Year’s Eve', 'Fin de Año') : m === 11 && d.getDay() === 4 && n > 21 && n < 29 ? t('Thanksgiving', 'Acción de Gracias') : m === em && n === ed ? t('Easter', 'Pascua') : '';
  };

  const deposit = t('A 40% deposit secures your date.', 'Un depósito del 40% aparta su fecha.');
  // Everything the form can tell a client before they send it
  function check(k) {
    const guests = parseInt($('guests').value, 10) || 0, service = $('service').selectedIndex, [min, max] = k === 'dinner' ? [2] : size[service];
    const r = { guests: '', guestsBad: '', date: [], dateBad: '', rest: t('The rest is due seven days before.', 'El resto se paga a más tardar siete días antes.') };
    if (!guests) r.guestsBad = t('Please add the number of guests', 'Escriba el número de invitados');
    else if (min && guests < min) r.guestsBad = t(`The minimum is ${min} guests`, `El mínimo es de ${min} invitados`);
    else if (max && guests > max) r.guests = t(`Usually up to ${max} guests. I quote larger events individually.`, `Normalmente hasta ${max} invitados. Los eventos más grandes se cotizan aparte.`);
    const [y, m, d] = $('date').value.split('-').map(Number);
    if (!(y > 1999)) { r.dateBad = t('Please choose a date', 'Elija una fecha'); return r; }
    const date = new Date(y, m - 1, d), now = new Date(); now.setHours(0, 0, 0, 0);
    const away = Math.round((date - now) / 864e5), h = holiday(date), lunch = (service === 2 || service === 3) && k === 'corporate', big = guests >= 25;
    if (away < 0) { r.dateBad = t('That date has already passed', 'Esa fecha ya pasó'); return r; }
    if (date.getDay() === 1) r.date.push(t('I don’t cook on Mondays. Could another day work?', 'Los lunes no cocino. ¿Le funcionaría otro día?'));
    if (h) r.date.push(t(`${h} carries a 25% holiday premium.`, `${h} tiene un cargo adicional del 25% por día festivo.`));
    const [need, words] = h ? [42, t('6–8 weeks', 'de 6 a 8 semanas')] : big ? [21, t('3–6 weeks', 'de 3 a 6 semanas')] : lunch ? [5, t('at least 3 business days', 'al menos 3 días hábiles')] : k === 'dinner' ? [14, t('2–4 weeks', 'de 2 a 4 semanas')] : [14, ''];
    if (away < need) r.date.push(words ? t(`That’s soon. I usually need ${words}, so please call me at (657) 775-0608.`, `Falta poco para esa fecha. Normalmente necesito ${words} de anticipación, así que llámeme, por favor, al (657) 775-0608.`) : t('That’s soon, so please call me at (657) 775-0608.', 'Falta poco para esa fecha, así que llámeme, por favor, al (657) 775-0608.'));
    r.rest = away > 7 ? t(`The rest is due ${say(new Date(y, m - 1, d - 7))}.`, `El resto se paga a más tardar el ${say(new Date(y, m - 1, d - 7))}.`) : t('The rest is normally due seven days before.', 'El resto normalmente se paga siete días antes.');
    return r;
  }
  function glance() {
    const k = kind(), r = check(k), event = k !== 'meal';
    $('amount').textContent = k === 'meal' ? '$' + cost(people) : k === 'dinner' ? '$650' : t('Quoted for you', 'Según cotización');
    $('amount-note').textContent = k === 'meal' ? t('Starting price per session, groceries included', 'Precio mínimo por sesión, ingredientes incluidos') : k === 'dinner' ? t('Minimum booking, groceries included. Your quote depends on guests and menu.', 'Monto mínimo, ingredientes incluidos. Su cotización depende del número de invitados y del menú.') : t('Based on your guests, menu, location and style of service', 'Según sus invitados, el menú, el lugar y el tipo de servicio');
    const lines = event ? [deposit, r.rest] : [t('Weekly places are full, so this adds you to the waitlist.', 'Los lugares semanales están llenos, así que su solicitud entra a la lista de espera.'), t('You’ll hear from me when a place opens that suits you.', 'Le aviso en cuanto se abra un lugar que le convenga.')];
    if (lines.join() !== [...$('tips').children].map(x => x.textContent).join()) $('tips').replaceChildren(...lines.map(x => { const li = document.createElement('li'); li.textContent = x; return li; }));
    const typed = id => $(id).value !== '';
    $('n-guests').textContent = typed('guests') ? r.guestsBad || r.guests : '';
    $('n-date').textContent = typed('date') ? r.dateBad || r.date.join(' ') : '';
  }
  const swap = () => {
    const k = kind();
    all('.fields [data-for]').forEach(e => { e.hidden = !e.dataset.for.split(' ').includes(k); });
    $('send').textContent = k === 'meal' ? t('Join the waitlist', 'Unirme a la lista de espera') : t('Send my request', 'Enviar mi solicitud');
    glance();
  };

  if ($('people')) { $('less').onclick = () => setPeople(people - 1); $('more').onclick = () => setPeople(people + 1); }
  document.addEventListener('click', e => { const a = e.target.closest('a[data-kind]'); if (a) { $('k-' + a.dataset.kind).checked = true; swap(); } });

  const form = $('form'), aside = document.querySelector('.glance');
  form.addEventListener('input', e => {
    if (e.target.name === 'kind') swap(); else if (e.target.id === 'home') setPeople(+e.target.value); else glance();
    if ($('e-' + e.target.id)) { $('e-' + e.target.id).hidden = true; e.target.removeAttribute('aria-invalid'); }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const k = kind(), r = check(k), wrong = k === 'meal' ? {} : { date: r.dateBad, guests: r.guestsBad };
    for (const id of ['date', 'guests']) if (wrong[id]) { $('e-' + id).textContent = wrong[id]; $('n-' + id).textContent = ''; }
    const bad = ['date', 'guests', 'name', 'email'].filter(id => {
      const no = id === 'name' ? !$('name').value.trim() : id === 'email' ? !/^\S+@\S+\.\S+$/.test($('email').value.trim()) : !!wrong[id];
      $('e-' + id).hidden = !no;
      if (no) { $(id).setAttribute('aria-invalid', 'true'); $(id).setAttribute('aria-describedby', 'e-' + id); }
      return no;
    });
    if (bad.length) return $(bad[0]).focus();
    $('done-h').textContent = t('Thank you, ', 'Gracias, ') + $('name').value.trim().split(/\s+/)[0] + '.';
    form.hidden = aside.hidden = true;
    $('done').hidden = false;
    $('done').focus();
  });
  $('again').onclick = () => { $('done').hidden = true; form.hidden = aside.hidden = false; $('name').focus(); };

  const asked = new URLSearchParams(location.search).get('kind');
  if ($('k-' + asked)) $('k-' + asked).checked = true;
  swap();
  setPeople(4);
}
