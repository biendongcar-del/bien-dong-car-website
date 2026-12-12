/* BIEN DONG CAR: contact intent analytics, no customer data. */
(function () {
  'use strict';
  if (window.__bdcContactTracking) return;
  window.__bdcContactTracking = true;
  const lang = ({en:'en',zh:'zh',ko:'ko'})[location.pathname.split('/')[1]] || 'vi';
  const last = new Map();
  document.addEventListener('click', function (event) {
    const a = event.target.closest && event.target.closest('a[href]');
    if (!a || typeof window.gtag !== 'function') return;
    const href = a.getAttribute('href') || '';
    let name;
    if (/^tel:/i.test(href)) name = 'click_call';
    else {
      let u; try { u = new URL(href, location.href); } catch (_) { return; }
      const host = u.hostname.toLowerCase();
      if (host === 'zalo.me') name = 'click_zalo';
      else if (['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(host)) name = 'click_whatsapp';
      else if (['t.me','telegram.me'].includes(host)) name = 'click_telegram';
      else if (['weixin.qq.com','wechat.com','www.wechat.com'].includes(host)) name = 'click_wechat';
    }
    if (!name) return;
    const now = Date.now();
    if (now - (last.get(name) || 0) < 1000) return;
    last.set(name, now);
    window.gtag('event', name, {send_to:'G-TQ94BTCKE7', site_language:lang});
  }, true);
})();
