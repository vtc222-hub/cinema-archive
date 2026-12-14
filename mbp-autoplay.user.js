// ==UserScript==
// @name         أرشيف السينما: تشغيل مباشر في MovieBoxPro
// @namespace    https://vtc222-hub.github.io/cinema-archive/
// @version      1.0
// @description  لما تضغط «شاهد على MovieBoxPro» في أرشيف السينما: يفتح الفيلم ويشغّله بأول جودة.
// @match        https://www.movieboxpro.app/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==
(function () {
  'use strict';
  const TAG = '#play';
  if (location.hash !== TAG) return; // يشتغل فقط لما تجي من زر أرشيف السينما

  const wait = (fn, ms = 15000) => new Promise(res => {
    const t0 = Date.now();
    (function tick() {
      const r = fn();
      if (r) return res(r);
      if (Date.now() - t0 > ms) return res(null);
      setTimeout(tick, 300);
    })();
  });

  (async () => {
    // صفحة البحث: إذا طلعت نتيجة وحدة، افتحها
    if (location.pathname === '/index/search') {
      const links = await wait(() => {
        const s = [...new Set([...document.querySelectorAll('a[href]')]
          .map(a => a.getAttribute('href'))
          .filter(h => /^\/(movie|tvshow)\/\d+$/.test(h)))];
        return s.length ? s : null;
      });
      if (links && links.length === 1) location.replace(links[0] + TAG);
      return;
    }
    // صفحة الفيلم: اضغط تشغيل، ثم اختر أول جودة
    if (/^\/movie\/\d+$/.test(location.pathname)) {
      const btn = await wait(() => [...document.querySelectorAll('div,a,button')].find(e => {
        const t = e.textContent.trim();
        return e.childElementCount < 4 && t.length < 30 && /^\W*(PLAY|CONTINUE)\b/i.test(t);
      }));
      if (!btn) return;
      history.replaceState(null, '', location.pathname);
      btn.click();
      const first = await wait(() => document.querySelector('.sidebarcon2 li.play'), 8000);
      if (first) first.click();
    }
  })();
})();
