/* Gapper's visitor counter: Vercel Web Analytics, no cookies. On the landing page, the sample report and (through
   src/app/layout.tsx) every app page. Only the page's own address is sent: searches, sign-in codes and swing ids are
   taken off first. A link shared as ?from=chicago is counted as "<page>/from-chicago", so each post gets its own line.
   Off in the iPhone app, whose App Store privacy answers say nothing like this is collected. Says so: /privacy. */
(function () {
  'use strict';
  var cap = window.Capacitor;
  if ((cap && cap.isNativePlatform && cap.isNativePlatform()) || location.hostname !== 'getgapper.com') return;

  // The address the visitor arrived on. The bat search tidies its own address while the page loads, so by the time
  // this runs the tag may be gone from location.
  var nav = performance.getEntriesByType('navigation')[0];
  var landed = new URL(nav ? nav.name : location.href);
  var tag = (landed.searchParams.get('from') || '').toLowerCase();
  if (!/^[a-z0-9-]{1,30}$/.test(tag)) tag = '';

  function clean(view) {
    var url = new URL(view.url);
    var path = url.pathname;
    if (/^\/lab(\/|$)/.test(path)) return null;
    var from = tag && path === landed.pathname ? tag : '';
    tag = '';
    // "/" is the landing page for visitors and the app for anyone with a hitter set up.
    if (path === '/' && /(^|; )gapper_hitter=1/.test(document.cookie)) path = '/app';
    if (/^\/swings\/./.test(path)) path = '/swings/one';
    if (from) path = path.replace(/\/$/, '') + '/from-' + from;
    return Object.assign({}, view, { url: url.origin + path });
  }

  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', clean);
  var s = document.createElement('script');
  s.src = '/_vercel/insights/script.js';
  document.head.append(s);
})();
