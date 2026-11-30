/* R.G.FORGE | discord channel 1554904443055509504
   MTARISE website V2 - small, dependency-free behaviour: menu, reveal, enquiry forms (email app), portfolio. */
(function () {
  'use strict';
  var EMAIL = 'anto@mtarise.com';
  var PHONE = '087 453 3339';
  document.documentElement.classList.add('js');

  // ── Menu ───────────────────────────────────────────
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.querySelector('.lbl').textContent = open ? 'Close' : 'Menu';
    };
    btn.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); btn.focus(); }
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 920) setOpen(false); });
  }

  // ── Reveal on scroll ───────────────────────────────
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else { items.forEach(function (el) { el.classList.add('in'); }); }

  // ── Where the visitor came from (sent inside the enquiry email, never stored elsewhere) ──
  function store(k, v) { try { if (v && !sessionStorage.getItem(k)) sessionStorage.setItem(k, v); } catch (e) {} }
  function read(k) { try { return sessionStorage.getItem(k) || ''; } catch (e) { return ''; } }
  var qs = new URLSearchParams(location.search);
  store('mt_landing', location.pathname.replace(/^\//, '') || 'index.html');
  store('mt_ref', document.referrer && document.referrer.indexOf(location.host) === -1 ? document.referrer : '');
  var utm = ['utm_source', 'utm_medium', 'utm_campaign'].map(function (k) { return qs.get(k) ? k.slice(4) + '=' + qs.get(k) : ''; }).filter(Boolean).join(', ');
  store('mt_utm', utm);
  function sourceLine() {
    var parts = [];
    if (read('mt_utm')) parts.push('campaign: ' + read('mt_utm'));
    if (read('mt_ref')) parts.push('came from: ' + read('mt_ref'));
    parts.push('first page: ' + (read('mt_landing') || 'unknown'));
    return parts.join(' | ');
  }

  // ── Form helpers ───────────────────────────────────
  function val(form, name) {
    var els = form.querySelectorAll('[name="' + name + '"]');
    if (!els.length) return '';
    if (els[0].type === 'radio' || els[0].type === 'checkbox') {
      return Array.prototype.filter.call(els, function (x) { return x.checked; }).map(function (x) { return x.value; }).join(', ');
    }
    return (els[0].value || '').trim();
  }
  function setError(el, msg) {
    var id = el.id + '-err';
    var old = document.getElementById(id);
    if (old) old.remove();
    if (msg) {
      el.setAttribute('aria-invalid', 'true');
      var s = document.createElement('span');
      s.className = 'err'; s.id = id; s.textContent = msg;
      el.insertAdjacentElement('afterend', s);
      el.setAttribute('aria-describedby', ((el.getAttribute('data-hint') || '') + ' ' + id).trim());
    } else {
      el.removeAttribute('aria-invalid');
      if (el.getAttribute('data-hint')) el.setAttribute('aria-describedby', el.getAttribute('data-hint'));
      else el.removeAttribute('aria-describedby');
    }
  }
  function validate(form) {
    var first = null;
    form.querySelectorAll('[data-required]').forEach(function (el) {
      var msg = '';
      var v = (el.value || '').trim();
      if (!v) msg = el.getAttribute('data-required');
      else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Please check the email address.';
      setError(el, msg);
      if (msg && !first) first = el;
    });
    var phone = form.querySelector('[name=phone]');
    var email = form.querySelector('[name=email]');
    if (phone && email && form.hasAttribute('data-phone-or-email')) {
      var none = !phone.value.trim() && !email.value.trim();
      setError(phone, none ? 'Please give a phone number or an email address.' : '');
      if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        setError(email, 'Please check the email address.'); if (!first) first = email;
      } else if (!none) setError(email, '');
      if (none && !first) first = phone;
    }
    var files = form.querySelector('input[type=file]');
    if (files && files.files) {
      var big = Array.prototype.filter.call(files.files, function (f) { return f.size > 10 * 1024 * 1024; });
      setError(files, big.length ? 'Files over 10 MB cannot be attached by email: ' + big.map(function (f) { return f.name; }).join(', ') : '');
      if (big.length && !first) first = files;
    }
    if (first) { first.focus(); return false; }
    return true;
  }
  function mailto(subject, body) {
    return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  // ── Project enquiry (quote.html) ───────────────────
  var preset = qs.get('type');
  var typeSel = document.getElementById('q-type');
  if (typeSel && preset) {
    Array.prototype.forEach.call(typeSel.options, function (o) { if (o.value.toLowerCase().indexOf(preset.toLowerCase()) === 0 || o.dataset.key === preset) typeSel.value = o.value; });
  }
  var quote = document.getElementById('quoteForm');
  var shareFiles = [], shareText = '';
  if (quote) {
    var fileInput = quote.querySelector('input[type=file]');
    if (fileInput) fileInput.addEventListener('change', function () {
      var list = document.getElementById('q-file-list');
      if (list) list.textContent = Array.prototype.map.call(fileInput.files, function (f) { return f.name; }).join(', ');
    });
    quote.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(quote)) return;
      shareFiles = fileInput ? Array.prototype.filter.call(fileInput.files, function (f) { return f.size > 0; }) : [];
      var L = [
        'NEW PROJECT ENQUIRY - mtarise.com', '',
        'Name:            ' + val(quote, 'name'),
        'Phone:           ' + (val(quote, 'phone') || '-'),
        'Email:           ' + (val(quote, 'email') || '-'),
        'Contact by:      ' + (val(quote, 'contact') || 'Any'),
        '', 'Project type:    ' + val(quote, 'type'),
        'Property area:   ' + (val(quote, 'location') || '-'),
        'Stage:           ' + (val(quote, 'stage') || '-'),
        'Budget:          ' + (val(quote, 'budget') || '-'),
        'Hoped-for start: ' + (val(quote, 'start') || '-'),
        '', 'ABOUT THE PROJECT', val(quote, 'description'),
        '', 'Files chosen:    ' + (shareFiles.map(function (f) { return f.name; }).join(', ') || 'None') + (shareFiles.length ? '  (please attach them to this email)' : ''),
        '', 'Source:          ' + sourceLine()
      ];
      shareText = L.join('\n');
      var link = mailto('Project enquiry: ' + val(quote, 'type') + ' - ' + val(quote, 'name'), shareText);
      document.getElementById('q-mail').href = link;
      var canShare = false;
      try { canShare = shareFiles.length > 0 && !!navigator.canShare && navigator.canShare({ files: shareFiles }); } catch (x) { canShare = false; }
      document.getElementById('q-share').classList.toggle('hidden', !canShare);
      document.getElementById('q-attach-tip').classList.toggle('hidden', !shareFiles.length);
      quote.classList.add('hidden');
      var done = document.getElementById('q-done');
      done.classList.remove('hidden');
      done.focus();
      if (!canShare) window.location.href = link;
    });
    var share = document.getElementById('q-share');
    if (share) share.addEventListener('click', function () {
      try {
        navigator.share({ title: 'Project enquiry for MTARISE', text: 'To: ' + EMAIL + '\n\n' + shareText, files: shareFiles })
          .catch(function () {});
      } catch (x) {}
    });
    var edit = document.getElementById('q-edit');
    if (edit) edit.addEventListener('click', function () {
      document.getElementById('q-done').classList.add('hidden');
      quote.classList.remove('hidden');
      quote.querySelector('input,select,textarea').focus();
    });
  }

  // ── Short message (contact.html) ───────────────────
  var contact = document.getElementById('contactForm');
  if (contact) contact.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(contact)) return;
    var body = ['MESSAGE FROM mtarise.com', '',
      'Name:   ' + val(contact, 'name'), 'Phone:  ' + (val(contact, 'phone') || '-'), 'Email:  ' + (val(contact, 'email') || '-'),
      '', val(contact, 'message'), '', 'Source: ' + sourceLine()].join('\n');
    var link = mailto('Website message - ' + val(contact, 'name'), body);
    document.getElementById('c-mail').href = link;
    contact.classList.add('hidden');
    var done = document.getElementById('c-done');
    done.classList.remove('hidden'); done.focus();
    window.location.href = link;
  });

  // ── Portfolio filter + before/after ────────────────
  var filters = document.querySelectorAll('.filters button');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      filters.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var cat = b.getAttribute('data-cat');
      document.querySelectorAll('[data-cat-card]').forEach(function (c) {
        c.hidden = !(cat === 'all' || c.getAttribute('data-cat-card') === cat);
      });
    });
  });
  document.querySelectorAll('.ba input[type=range]').forEach(function (r) {
    var box = r.closest('.ba');
    var set = function () { box.style.setProperty('--pos', r.value + '%'); };
    r.addEventListener('input', set); set();
  });
  void PHONE;
})();
