/* Small behaviour for the Complete design's pages */
for (const a of document.querySelectorAll('.strip a')) if (a.pathname.includes('/complete/')) a.setAttribute('aria-current', 'page');
