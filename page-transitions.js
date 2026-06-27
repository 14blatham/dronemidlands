// Fade in on load, fade out before navigation — robust against hash links & bfcache
(function () {
  const style = document.createElement('style');
  style.textContent = `
    body { animation: pageFadeIn 0.25s ease-out; }
    @keyframes pageFadeIn  { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
    body.page-leaving { animation: pageFadeOut 0.2s ease-in forwards; pointer-events: none; }
    @keyframes pageFadeOut { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(-4px); } }
  `;
  document.head.appendChild(style);

  // Always make sure the page is visible & interactive when it (re)appears —
  // covers back/forward (bfcache) restores and aborted navigations.
  function clearLeaving() { document.body.classList.remove('page-leaving'); }
  window.addEventListener('pageshow', clearLeaving);
  window.addEventListener('popstate', clearLeaving);

  document.addEventListener('click', function (e) {
    // Respect modifier clicks, middle-click, and already-handled events
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const link = e.target.closest('a[href]');
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return;

    const href = link.getAttribute('href');
    if (!href || href === '#' || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return;

    const dest = new URL(href, window.location.href);

    // Same-document hash link (e.g. #how-it-works): let the browser scroll natively.
    // Do NOT fade out — there is no page load to fade back in, which would leave a blank page.
    if (dest.pathname === window.location.pathname && dest.search === window.location.search && dest.hash) return;

    e.preventDefault();
    document.body.classList.add('page-leaving');
    setTimeout(function () { window.location.href = dest.href; }, 200);
  });
})();
