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
  // Direct sending (Web3Forms) when the form carries a key; otherwise the visitor's email app is used.
  function setMode(form, done, direct) {
    [form, done].forEach(function (root) {
      if (!root) return;
      root.querySelectorAll('[data-mode]').forEach(function (el) {
        el.classList.toggle('hidden', el.getAttribute('data-mode') !== (direct ? 'direct' : 'mail'));
      });
    });
  }
  function sendDirect(form, subject, text, replyTo) {
    var payload = { access_key: form.getAttribute('data-key'), subject: subject, from_name: 'mtarise.com website',
      message: text, botcheck: form.querySelector('[name=botcheck]') && form.querySelector('[name=botcheck]').checked };
    if (replyTo) payload.replyto = replyTo;
    return fetch(form.getAttribute('data-endpoint'), {
      method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload)
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error(j.message || r.status); return j; }); });
  }
  function busy(form, on) {
    var b = form.querySelector('button[type=submit]');
    if (!b) return;
    if (on) { b.dataset.label = b.textContent; b.textContent = 'Sending...'; b.disabled = true; }
    else { b.textContent = b.dataset.label || b.textContent; b.disabled = false; }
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
    var qDirect = !!quote.getAttribute('data-key');
    setMode(quote, document.getElementById('q-done'), qDirect);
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
        '', 'Files chosen:    ' + (shareFiles.map(function (f) { return f.name; }).join(', ') || 'None') + (shareFiles.length ? (qDirect ? '  (customer will send them by WhatsApp or email)' : '  (please attach them to this email)') : ''),
        '', 'Source:          ' + sourceLine()
      ];
      shareText = L.join('\n');
      var qSubject = 'Project enquiry: ' + val(quote, 'type') + ' - ' + val(quote, 'name');
      var link = mailto(qSubject, shareText);
      if (qDirect) {
        busy(quote, true);
        sendDirect(quote, qSubject, shareText, val(quote, 'email')).then(function () {
          busy(quote, false);
          setMode(quote, document.getElementById('q-done'), true);
          quote.classList.add('hidden');
          var d = document.getElementById('q-done'); d.classList.remove('hidden'); d.focus();
        }).catch(function () {
          busy(quote, false);
          setMode(quote, document.getElementById('q-done'), false);
          finishMail();
        });
        return;
      }
      finishMail();
      function finishMail() {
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
      }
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
  var cDirect = !!(contact && contact.getAttribute('data-key'));
  if (contact) setMode(contact, document.getElementById('c-done'), cDirect);
  if (contact) contact.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(contact)) return;
    var body = ['MESSAGE FROM mtarise.com', '',
      'Name:   ' + val(contact, 'name'), 'Phone:  ' + (val(contact, 'phone') || '-'), 'Email:  ' + (val(contact, 'email') || '-'),
      '', val(contact, 'message'), '', 'Source: ' + sourceLine()].join('\n');
    var cSubject = 'Website message - ' + val(contact, 'name');
    var link = mailto(cSubject, body);
    document.getElementById('c-mail').href = link;
    var showDone = function () {
      contact.classList.add('hidden');
      var d = document.getElementById('c-done'); d.classList.remove('hidden'); d.focus();
    };
    if (cDirect) {
      busy(contact, true);
      sendDirect(contact, cSubject, body, val(contact, 'email')).then(function () {
        busy(contact, false); setMode(contact, document.getElementById('c-done'), true); showDone();
      }).catch(function () {
        busy(contact, false); setMode(contact, document.getElementById('c-done'), false); showDone();
        window.location.href = link;
      });
      return;
    }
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
  // ── Working drawing (2.1.2): 3D excavator in an iframe, loaded when the section comes near, paused off screen ──
  document.querySelectorAll('[data-works]').forEach(function (box) {
    var f = null;
    function load() {
      if (f) return;
      f = document.createElement('iframe');
      f.src = box.getAttribute('data-works'); f.title = box.getAttribute('data-title') || 'Interactive drawing';
      box.appendChild(f); box.classList.add('on');
    }
    var b = box.querySelector('button'); if (b) b.addEventListener('click', load);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) load();
          if (f && f.contentWindow) f.contentWindow.postMessage(e.isIntersecting ? 'td:play' : 'td:pause', '*');
        });
      }, { rootMargin: '120px 0px' }).observe(box);
    }
  });
  void PHONE;
})();
