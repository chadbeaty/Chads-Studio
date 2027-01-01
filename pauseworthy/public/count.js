/* Visitor counts and button taps, through Vercel Web Analytics. No cookies. Taps are counted as pages named
   "/event/..." because the free plan has no custom events. Only the page's own address is sent, never what someone
   typed or searched. What this does is written up on /privacy. */
(function () {
  'use strict';
  // Which post or ad brought them, kept only while the tab is open. It goes along with the form if they send it.
  try {
    if (!sessionStorage.getItem('pw:came')) {
      var q = new URLSearchParams(location.search);
      var bits = ['from', 'utm_source', 'utm_medium', 'utm_campaign'].map(function (k) { return q.get(k); }).filter(Boolean);
      var ref = document.referrer && new URL(document.referrer).hostname;
      if (ref && ref !== location.hostname) bits.push(ref);
      sessionStorage.setItem('pw:came', (bits.join(', ') + ' (landed on ' + location.pathname.replace(/^\/for\/.*/, 'a private report') + ')').trim().slice(0, 280));
    }
  } catch {}

  var live = !/^(localhost|127\.)/.test(location.hostname) && !/^\/desk/.test(location.pathname);
  // Waiting taps. Each one is turned into its "/event/..." page in beforeSend, below. Don't hand Vercel's script a `path`
  // instead: it keeps using that path for every page after it.
  var taps = [];
  window.pwEvents = [];
  window.pwTrack = function (name) {
    if (!/^[a-z0-9-]{1,60}$/.test(name)) return;
    window.pwEvents.push(name);
    if (!live) return;
    taps.push(name);
    window.va('pageview', {});
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-track]');
    if (el) window.pwTrack(el.getAttribute('data-track'));
  });
  if (!live) return;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va('beforeSend', function (view) {
    var url = new URL(view.url, location.origin);
    var tap = taps.shift();
    if (tap) return Object.assign({}, view, { url: url.origin + '/event/' + tap });
    // A private report's address is a secret, so it's only ever counted as "/for".
    return /^\/desk/.test(url.pathname) ? null : Object.assign({}, view, { url: url.origin + url.pathname.replace(/^\/for\/.*/, '/for') });
  });
  var s = document.createElement('script');
  s.src = '/_vercel/insights/script.js';
  document.head.append(s);
})();
