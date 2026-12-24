// ExportBandhu: small helpers. No tracking, no backend. Forms only open WhatsApp on your device.
(function () {
  var WA = 'https://wa.me/919264440314?text=';
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('nav.main');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  // Contact form: compose a WhatsApp message.
  var form = document.getElementById('enquiry-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var get = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; };
      var lines = [
        'Hello ExportBandhu, I want help with export registrations or refunds.',
        'Name: ' + get('f-name'),
        'Business: ' + get('f-business'),
        'City and state: ' + get('f-city'),
        'Product or service: ' + get('f-product'),
        'Interested in: ' + get('f-package'),
        'Preferred language: ' + get('f-lang'),
        'Message: ' + get('f-message')
      ].filter(function (l) { return !/: $/.test(l); });
      window.open(WA + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
  }
  var sel = document.getElementById('f-package');
  if (sel && window.URLSearchParams) {
    var pkg = new URLSearchParams(window.location.search).get('package');
    if (pkg) for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === pkg) { sel.selectedIndex = i; break; }
  }

  // "Which registrations do you need?" checklist. Works only on the answers the visitor picks.
  var ck = document.getElementById('checklist');
  if (!ck) return;
  var qs = ck.querySelector('.ck-q'), out = ck.querySelector('.ck-out'), list = ck.querySelector('.ck-list');
  var adRow = ck.querySelector('[data-q="ad"]');
  var val = function (n) { var el = ck.querySelector('input[name="ck-' + n + '"]:checked'); return el ? el.value : ''; };
  var setv = function (n, v) { var el = ck.querySelector('input[name="ck-' + n + '"][value="' + v + '"]'); if (el) el.checked = true; };
  var sync = function () { var s = val('sell'); if (adRow) adRow.hidden = (s === 'services'); };
  ck.addEventListener('change', sync);
  if (window.URLSearchParams) {
    var p = new URLSearchParams(window.location.search);
    var t = p.get('type');
    if (t === 'none') { setv('iec', 'no'); setv('gst', 'no'); setv('udyam', 'no'); setv('rcmc', 'no'); setv('ad', 'no'); }
    if (t === 'gst-no-iec') { setv('gst', 'yes'); setv('iec', 'no'); }
    if (t === 'services') { setv('sell', 'services'); }
    if (t === 'iec-update') { setv('iec', 'yes'); }
    var pr = p.get('product'), pe = document.getElementById('ck-product');
    if (pr && pe) pe.value = pr.slice(0, 120);
  }
  sync();

  var label = { goods: 'Goods', services: 'Services', both: 'Goods and services', yes: 'Yes', no: 'No', unsure: 'Not sure' };
  ck.addEventListener('submit', function (e) {
    e.preventDefault();
    var s = val('sell'), iec = val('iec'), gst = val('gst'), ud = val('udyam'), rc = val('rcmc'), ad = val('ad');
    var goods = s === 'goods' || s === 'both';
    var err = ck.querySelector('.ck-err');
    if (!s || !iec || !gst || !ud || !rc || (goods && !ad)) { err.hidden = false; return; }
    err.hidden = true;
    var items = [];
    var add = function (done, name, text) { items.push({ done: done, name: name, text: text }); };
    if (iec === 'yes') add(true, 'IEC', 'You have it. DGFT asks you to update it every year between April and June. There is no fee for the update.');
    else add(false, 'IEC', 'Apply on dgft.gov.in. The government fee for a new IEC is \u20b9500.');
    if (gst === 'yes') add(false, 'LUT', 'File an LUT on the GST portal for this financial year, so you can export without paying GST first.');
    else add(false, 'GST registration', 'Check whether your business needs GST registration. We tell you on the first chat.');
    if (ud === 'yes') add(true, 'Udyam', 'You have it.');
    else add(false, 'Udyam', 'Free, and done only on the official Udyam portal. You fill it yourself; we explain the form at no charge. It is not needed to export.');
    if (goods) {
      if (ad === 'yes') add(true, 'AD code', 'You have it. Check that it is registered on ICEGATE.');
      else add(false, 'AD code', 'Get an AD code from your bank and register it once on ICEGATE, the customs portal. It then covers all ports.');
    }
    if (rc === 'yes') add(true, 'Export promotion council', 'You have the membership certificate (RCMC).');
    else add(false, 'Export promotion council', 'Join the council for your product group. The council sets its own membership fee.');
    add(false, 'India\u2013USA Trade Facilitation Portal', 'Sign up and make a clear profile. There is no registration charge. The portal asks for your council certificate.');

    var tick = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
    list.innerHTML = items.map(function (it) {
      return '<li class="' + (it.done ? 'done' : 'todo') + '"><span class="ck-mark">' + (it.done ? tick : '') + '</span><div><b>' + esc(it.name) +
        (it.done ? ' <em>Done</em>' : ' <em>To do</em>') + '</b><span>' + esc(it.text) + '</span></div></li>';
    }).join('');
    var todo = items.filter(function (it) { return !it.done; }).length;
    ck.querySelector('.ck-count').textContent = todo === 1 ? '1 step left' : todo + ' steps left';
    var prodEl = document.getElementById('ck-product'), cityEl = document.getElementById('ck-city');
    var prod = prodEl ? prodEl.value.trim() : '', city = cityEl ? cityEl.value.trim() : '';
    var msg = ['Hello ExportBandhu, I made the registration checklist on your website.',
      prod ? 'Product or service: ' + prod : '', city ? 'City and state: ' + city : '',
      'I sell: ' + label[s], 'IEC: ' + label[iec], 'GST: ' + label[gst], 'Udyam: ' + label[ud],
      goods ? 'AD code: ' + label[ad] : '', 'Export promotion council membership: ' + label[rc],
      'Please help me with the steps left.'].filter(Boolean).join('\n');
    ck.querySelector('.ck-send').href = WA + encodeURIComponent(msg);
    qs.hidden = true; out.hidden = false;
    var h = out.querySelector('h3'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  });
  var back = ck.querySelector('.ck-back');
  if (back) back.addEventListener('click', function () { out.hidden = true; qs.hidden = false; });
})();
