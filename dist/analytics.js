'use strict';
(() => {
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  const page = location.pathname === '/' ? '/index.html' : location.pathname;
  function record(kind, target) {
    const payload = JSON.stringify({kind, page, target});
    if (!navigator.sendBeacon?.('/analytics', payload)) {
      fetch('/analytics', {method: 'POST', body: payload, keepalive: true}).catch(() => {});
    }
  }
  function stay() {
    try {
      const now = Date.now();
      const last = Number(sessionStorage.getItem('archive:last-activity'));
      if (!last || now - last > 30 * 60 * 1000) record('visit');
      sessionStorage.setItem('archive:last-activity', String(now));
    } catch {
      // Page views still work when the browser blocks session storage.
    }
  }
  stay();
  record('view');
  function linkClick(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    recordLink(link.href);
  }
  function recordLink(href) {
    const url = new URL(href, location.href);
    if (!['https:', 'http:'].includes(url.protocol)) return;
    stay();
    if (url.origin !== location.origin) record('external', (url.origin + url.pathname).slice(0, 300));
    else {
      const target = url.pathname === '/' ? '/index.html' : url.pathname;
      if (target !== page) record('internal', target);
    }
  }
  window.recordArchiveNavigation = recordLink;
  document.addEventListener('click', linkClick);
  document.addEventListener('auxclick', linkClick);
})();
