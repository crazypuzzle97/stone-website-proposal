/* On every page: marks the current design and page, closes the phone menu, and shows or hides the notes. */
{
  const here = location.pathname.split('/'), page = here.pop() || 'index.html', design = here.pop();
  for (const a of document.querySelectorAll('.strip a')) if (a.pathname.includes('/' + design + '/')) a.setAttribute('aria-current', 'true');
  for (const a of document.querySelectorAll('header nav a, .rail nav a')) if (!a.classList.contains('lang') && a.pathname.endsWith('/' + page)) a.setAttribute('aria-current', 'page');
  for (const a of document.querySelectorAll('.menu a')) a.addEventListener('click', () => { a.closest('details').open = false; });
  const answer = location.hash && document.getElementById(location.hash.slice(1));
  if (answer && answer.matches('details')) { answer.open = true; answer.scrollIntoView({ block: 'center' }); }
  const button = document.getElementById('notes'), spanish = document.documentElement.lang === 'es';
  const keep = v => { try { return v === undefined ? localStorage.getItem('notes') : localStorage.setItem('notes', v); } catch { return null; } };
  const show = on => {
    document.body.classList.toggle('no-notes', !on);
    button.textContent = spanish ? (on ? 'Ocultar notas' : 'Ver notas') : on ? 'Hide notes' : 'Show notes';
  };
  let on = keep() !== 'off';
  show(on);
  button.addEventListener('click', () => { on = !on; keep(on ? 'on' : 'off'); show(on); });
}
