/* The fridge: five shelves, one per dinner in Chef Iliana's published sample week.
   Every container is a component she lists for that day on her menus page. */
{
  const rand = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const n1 = v => Math.round(v * 10) / 10;

  // Each filler draws food inside a box w wide and h tall; t is the top of the food.
  const heap = (w, h, t, c) =>
    `<path fill="${c}" d="M0 ${h}V${n1(t + 6)}Q${n1(w * .25)} ${n1(t - 5)} ${n1(w * .5)} ${n1(t + 2)}T${w} ${n1(t + 4)}V${h}Z"/>`;
  const spread = (r, w, h, t, n, f) => {
    let s = '';
    for (let i = 0; i < n; i++) s += f(n1(r() * w), n1(t + 4 + (h - t - 4) * Math.sqrt(i / n)), r, i);
    return s;
  };

  const fill = {
    grain: (r, w, h, t, [a, b, c]) => heap(w, h, t, a) + spread(r, w, h, t, w * 1.1 | 0, (x, y, q) =>
      `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="1.7" fill="${q() > .4 ? b : c}" transform="rotate(${q() * 180 | 0} ${x} ${y})"/>`),
    leaf: (r, w, h, t, cs) => heap(w, h, t + 6, cs[0]) + spread(r, w, h, t, w / 4 | 0, (x, y, q, i) =>
      `<g transform="translate(${x} ${y}) rotate(${q() * 300 - 150 | 0}) scale(${n1(.8 + q() * .5)})"><path d="M0-13C9-7 9 6 0 13C-9 6-9-7 0-13Z" fill="${cs[1 + i % (cs.length - 1)]}"/><path d="M0-10V11" stroke="#ffffff70" stroke-width="1.3"/></g>`),
    chunk: (r, w, h, t, cs, z = 13) => heap(w, h, t + 4, cs[0]) + spread(r, w, h, t, w * (h - t) / (z * z * .55) | 0, (x, y, q, i) => {
      const s = z * (.8 + q() * .45), c = cs[i % cs.length];
      return `<g transform="translate(${x} ${y}) rotate(${q() * 90 | 0})"><rect x="${n1(-s / 2)}" y="${n1(-s / 2)}" width="${n1(s)}" height="${n1(s * .8)}" rx="3" fill="${c}"/><path d="M${n1(-s / 2 + 2)} ${n1(-s / 2 + 2)}h${n1(s * .6)}" stroke="#ffffff75" stroke-width="1.8" stroke-linecap="round"/></g>`;
    }),
    slab: (r, w, h, t, [a, b, c], grill) => {
      let s = heap(w, h, t + 16, c);
      const m = Math.max(2, Math.round(w / 46)), sw = w / m;
      for (let row = 1; row >= 0; row--) for (let i = 0; i < m; i++) {
        const x = i * sw + (row ? sw * .3 : 0) - 3, y = t + (row ? 0 : (h - t) * .46), H = (h - t) * .56;
        s += `<g transform="translate(${n1(x)} ${n1(y)})"><rect width="${n1(sw + 2)}" height="${n1(H)}" rx="${n1(H * .42)}" fill="${row ? c : a}"/><rect x="3" y="2" width="${n1(sw - 6)}" height="${n1(H * .34)}" rx="${n1(H * .17)}" fill="${b}"/>`;
        for (let k = 1; k < 4; k++) s += `<path d="M${n1(sw * k / 4 + 3)} 3q-5 ${n1(H * .4)} ${grill ? -8 : 2} ${n1(H - 7)}" fill="none" stroke="${grill || '#ffffffa0'}" stroke-width="${grill ? 3 : 1.8}" stroke-linecap="round"/>`;
        s += '</g>';
      }
      return s;
    },
    wet: (r, w, h, t, [a, b, ...bits]) => `<rect y="${n1(t)}" width="${w}" height="${n1(h - t)}" fill="${a}"/><rect y="${n1(t)}" width="${w}" height="5" fill="${b}"/>` +
      (bits.length ? spread(r, w, h, t + 6, w / 4 | 0, (x, y, q, i) => `<circle cx="${x}" cy="${y}" r="${n1(2 + q() * 3)}" fill="${bits[i % bits.length]}"/>`) : ''),
    stick: (r, w, h, t, cs) => heap(w, h, t + 5, cs[0]) + spread(r, w, h, t, w / 1.7 | 0, (x, y, q, i) =>
      `<rect x="${n1(x - 15)}" y="${y}" width="30" height="4.4" rx="2" fill="${cs[i % cs.length]}" transform="rotate(${q() * 56 - 28 | 0} ${x} ${y})"/>`),
    noodle: (r, w, h, t, [a, b, c]) => heap(w, h, t, a) + spread(r, w, h, t, w / 4 | 0, (x, y, q, i) =>
      `<path d="M${n1(x - 24)} ${y}q8-9 16 0t16 0 16-2" fill="none" stroke="${i % 2 ? b : c}" stroke-width="2.6" stroke-linecap="round"/>`),
    shrimp: (r, w, h, t) => heap(w, h, t + 10, '#e2835f') + spread(r, w, h, t + 5, w / 7 | 0, (x, y, q) =>
      `<g transform="translate(${x} ${y}) rotate(${q() * 200 - 60 | 0})"><path d="M-9 6A10 10 0 1 1 8 7" fill="none" stroke="#f59a77" stroke-width="8" stroke-linecap="round"/><path d="M-9-2l5 1M-4-9l2 5M4-9l-2 5M9-2l-5 1" stroke="#fff3ea" stroke-width="1.8"/><path d="M8 7l7 2-4 5z" fill="#cf3a1e"/></g>`),
    bok: (r, w, h, t) => {
      let s = heap(w, h, t + 8, '#2f6b33');
      const m = Math.round(w / 19);
      for (let i = 0; i < m; i++) {
        const x = n1((i + .5) * w / m), k = r() * 10 - 5 | 0;
        s += `<g transform="translate(${x} ${h}) rotate(${k})"><path d="M0 2C-15-8-17-${n1((h - t) * .75)} 0-${n1(h - t)}C17-${n1((h - t) * .75)} 15-8 0 2Z" fill="${i % 2 ? '#4f9a45' : '#3d8238'}"/><path d="M-7 2C-10-12-4-${n1((h - t) * .5)} 0-${n1((h - t) * .74)}C4-${n1((h - t) * .5)} 10-12 7 2Z" fill="#eef6de"/></g>`;
      }
      return s;
    },
    crumb: (r, w, h, t) => heap(w, h, t + 3, '#ece6d6') + spread(r, w, h, t, w * .7 | 0, (x, y, q, i) => i % 4
      ? `<rect x="${n1(x - 4)}" y="${n1(y - 4)}" width="${n1(6 + q() * 5)}" height="${n1(5 + q() * 4)}" rx="1.6" fill="${i % 3 ? '#fff' : '#f7f1e2'}" transform="rotate(${q() * 80 | 0} ${x} ${y})"/>`
      : `<path d="M${x} ${y}l5-5" stroke="#3d7c37" stroke-width="2.2" stroke-linecap="round"/>`),
    bread: (r, w, h, t) => {
      let s = '';
      const m = Math.max(3, w / 24 | 0), sw = w / m;
      for (let i = m - 1; i >= 0; i--) s += `<g transform="translate(${n1(i * sw)} ${n1(t - 2)})"><rect width="${n1(sw + 9)}" height="${n1(h - t + 12)}" rx="11" fill="#9a5b26"/><rect x="3" y="4" width="${n1(sw + 3)}" height="${n1(h - t + 8)}" rx="8" fill="#e5bd82"/><path d="M9 14h6M12 25h5M8 35h5" stroke="#c4935180" stroke-width="2.4" stroke-linecap="round"/></g>`;
      return s;
    }
  };

  const week = [
    { es: { d: 'Lunes', dish: 'Salmón glaseado con miso', say: 'Con bok choy al jengibre y ajo, arroz integral con ajonjolí y ensalada de pepino y wakame.' },
      d: 'Monday', dish: 'Miso-glazed salmon', say: 'With ginger-garlic bok choy, sesame brown rice and a cucumber-wakame salad.', good: 'High-protein, omega-3s, low-carb friendly',
      on: 'seared salmon, steamed bok choy, brown rice, salad with its dressing kept separate',
      box: [['slab', 150, ['#ee7f52', '#f7a27a', '#d3643b']], ['bok', 104], ['grain', 124, ['#a8743f', '#cf9d62', '#855527']], ['leaf', 92, ['#2f6b33', '#57a04b', '#86c06a', '#3d8238']]] },
    { es: { d: 'Martes', dish: 'Bowl mediterráneo de pollo souvlaki', say: 'Pollo a la parrilla con limón y orégano, tabulé de quinoa, tzatziki, calabacita, pimiento y cebolla morada rostizados, y hummus.' },
      d: 'Tuesday', dish: 'Mediterranean chicken souvlaki bowl', say: 'Lemon-oregano grilled chicken, quinoa tabbouleh, tzatziki, roasted zucchini, peppers and red onion, and hummus.', good: 'Lean protein, complex carbs, Mediterranean diet',
      on: 'marinated chicken, quinoa tabbouleh, house-made tzatziki, roasted vegetables, hummus from scratch',
      box: [['slab', 124, ['#dd9c4b', '#efbd74', '#b97a33'], '#6f3f17'], ['chunk', 112, ['#6fa650', '#e9d9a6', '#d8402a', '#8cc06a', '#f3e7be'], 7], ['wet', 50, ['#f7f8f0', '#fff', '#7fb36a'], 'jar'], ['chunk', 118, ['#7d9f3c', '#d8402a', '#f2ab1d', '#8e2f5e', '#a9c653']], ['wet', 50, ['#dcb877', '#edd199', '#c4502c'], 'jar']] },
    { es: { d: 'Miércoles', dish: 'Wraps de lechuga con pavo y albahaca tailandesa', say: 'Pavo salteado con albahaca tailandesa, jengibre, ajo y chile, con hojas de lechuga mantequilla, listones de pepino, zanahoria, hierbas frescas y salsa de cacahuate.' },
      d: 'Wednesday', dish: 'Thai basil turkey lettuce wraps', say: 'Turkey stir-fried with Thai basil, ginger, garlic and chilies, with butter lettuce cups, cucumber ribbons, carrots, fresh herbs and peanut sauce.', good: 'Low-carb, high-protein, gluten-free',
      on: 'cooked turkey, washed lettuce cups, julienned vegetables, house-made peanut sauce, fresh herb packets',
      box: [['chunk', 124, ['#8a5230', '#a96b41', '#c98a5a', '#3d7c37', '#93592f', '#cf3a1e'], 8], ['leaf', 120, ['#6fae4a', '#a5d271', '#c3e492', '#86c25a']], ['stick', 108, ['#ee7d1f', '#7fbf55', '#f59a3c', '#d9efb5']], ['wet', 50, ['#b9773a', '#d69a5c'], 'jar'], ['leaf', 58, ['#235a2c', '#3d8238', '#2f6b33'], 'jar']] },
    { es: { d: 'Jueves', dish: 'Guiso griego de lentejas y verduras', say: 'Lentejas rojas con espinaca, tomate y especias mediterráneas sobre arroz de coliflor, con queso feta desmoronado y eneldo fresco.' },
      d: 'Thursday', dish: 'Greek lentil and vegetable stew', say: 'Red lentils with spinach, tomatoes and Mediterranean spices over cauliflower rice, with crumbled feta and fresh dill.', good: 'Plant-based protein, fiber-rich, vegetarian',
      on: 'lentil stew, cauliflower rice, portioned feta and herbs, whole grain bread if you want it',
      box: [['wet', 160, ['#c8491f', '#e06a35', '#f0a04a', '#3d7c37', '#e8842f', '#a93214']], ['grain', 124, ['#ebe5cf', '#fffdf3', '#d6cdae']], ['crumb', 84], ['bread', 98]] },
    { es: { d: 'Viernes', dish: 'Salteado de camarón y verduras con especias asiáticas', say: 'Camarón al ajo y jengibre con chícharos dulces en vaina, brócoli, zanahoria y pimiento en salsa teriyaki ligera, sobre fideos soba o de calabacita.' },
      d: 'Friday', dish: 'Asian-spiced shrimp and vegetable stir-fry', say: 'Garlic-ginger shrimp with snap peas, broccoli, carrots and bell peppers in a light teriyaki sauce, over soba or zucchini noodles.', good: 'Quick-cooking protein, veggie-heavy, flexible carbs',
      on: 'marinated shrimp for a quick sauté, cut vegetables, soba noodles, sauce, spiralized zucchini',
      box: [['shrimp', 122], ['chunk', 120, ['#2f7a34', '#ee7d1f', '#5aa84a', '#d8402a', '#8cc95a']], ['noodle', 104, ['#8d6a4c', '#b6906c', '#a07a57']], ['wet', 50, ['#4a2413', '#7a4123'], 'jar'], ['noodle', 72, ['#6fae4a', '#a5d271', '#d5ecaa']]] }
  ];

  let uid = 0;
  const shelfSvg = (day, people, seed) => {
    const r = rand(seed * 7919 + 13), W = 560, base = 92, H = 40 + people * 5.5;
    const used = day.box.reduce((s, b) => s + b[1], 0), gap = (W - used) / (day.box.length - 1 || 1);
    let x = 0, out = '';
    for (const [kind, w, colors, extra] of day.box) {
      const jar = extra === 'jar' || w < 60, h = n1(jar ? H * .92 : H), y = n1(base - h), id = 'c' + uid++, rx = jar ? 10 : 9;
      const top = h * .2;
      out += `<g transform="translate(${n1(x)} ${y})"><rect x="5" y="${h - 3}" width="${w}" height="5" rx="2.5" fill="#6f92c6" opacity=".55"/>` +
        `<clipPath id="${id}"><path d="M0 0H${w}V${h - rx}Q${w} ${h} ${w - rx} ${h}H${rx}Q0 ${h} 0 ${h - rx}Z"/></clipPath>` +
        `<g clip-path="url(#${id})"><rect width="${w}" height="${h}" fill="#eaf4ff"/>${fill[kind](r, w, h, top, colors, extra === 'jar' ? undefined : extra)}` +
        `<rect x="${w - 9}" width="9" height="${h}" fill="#13297a" opacity=".13"/><rect x="5" y="7" width="5" height="${n1(h - 18)}" rx="2.5" fill="#fff" opacity=".75"/></g>` +
        `<path d="M.8 0V${h - rx}Q.8 ${h - .8} ${rx} ${h - .8}H${w - rx}Q${w - .8} ${h - .8} ${w - .8} ${h - rx}V0" fill="none" stroke="#fff" stroke-width="1.6"/>` +
        `<rect x="-3" y="-9" width="${w + 6}" height="12" rx="4" fill="currentColor"/><rect x="1" y="-7.5" width="${w - 2}" height="2.6" rx="1.3" fill="#fff" opacity=".45"/></g>`;
      x += w + gap;
    }
    return `<svg viewBox="-4 -2 568 96" aria-hidden="true">${out}</svg>`;
  };

  window.Fridge = { week, shelfSvg };
}
