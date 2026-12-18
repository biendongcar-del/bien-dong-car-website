/* Contact intent only: clicks do not confirm a sent message or booking. */
(function () {
  'use strict';
  if (window.__bdcContactTracking) return;
  window.__bdcContactTracking = true;
  const lang = ({en:'en',zh:'zh',ko:'ko'})[location.pathname.split('/')[1]] || 'vi';
  const adsId = 'AW-18512310291';
  const contactDestination = adsId + '/pBLdCJmUvckdEJPgrftE';
  const last = new Map();
  if (typeof window.gtag === 'function') {
    window.gtag('config', adsId, {send_page_view:false});
  }
  document.addEventListener('click', function (event) {
    if (typeof window.gtag !== 'function') return;
    const target = event.target && event.target.closest ?
      event.target : event.target && event.target.parentElement;
    if (!target || !target.closest) return;
    const control = target.closest('a[href], button.channel-btn');
    if (!control) return;
    let name;
    if (control.tagName === 'BUTTON') {
      // Only the existing explicit channel actions; opening a form is not a lead.
      const action = control.getAttribute('onclick') || '';
      const channel = action.match(/^\s*sendToChannel\(\s*['"](whatsapp|zalo|telegram|wechat)['"]\s*\)\s*;?\s*$/);
      if (channel) name = 'click_' + channel[1];
    } else {
      const href = control.getAttribute('href') || '';
      if (/^tel:/i.test(href)) name = 'click_call';
      else {
        let u; try { u = new URL(href, location.href); } catch (_) { return; }
        const host = u.hostname.toLowerCase();
        if (host === 'zalo.me') name = 'click_zalo';
        else if (['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(host)) name = 'click_whatsapp';
        else if (['t.me','telegram.me'].includes(host)) name = 'click_telegram';
        else if (['weixin.qq.com','wechat.com','www.wechat.com'].includes(host)) name = 'click_wechat';
      }
    }
    if (!name) return;
    const now = Date.now();
    if (last.has(name) && now - last.get(name) < 1000) return;
    last.set(name, now);
    window.gtag('event', name, {
      send_to:'G-TQ94BTCKE7', site_language:lang, transport_type:'beacon'
    });
    window.gtag('event', 'conversion', {
      send_to:contactDestination, transport_type:'beacon'
    });
    // Preserve native navigation; never transmit form values, phone numbers or message text.
  }, true);
})();
