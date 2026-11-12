/* EternsBooks demo site: shared logic for every page.
   Loaded in <head> so the login guard runs before the page is shown.
   Everything here is client-side only (this is a demo, not real security). */
(function () {
  'use strict';

  var root = document.documentElement;
  var page = root.getAttribute('data-page') || 'home';
  var PAGE_FILES = {
    home: 'index.html', login: 'login.html', about: 'about.html',
    blog: 'blog.html', ticket: 'ticket.html', payment: 'payment.html'
  };

  // Demo login: shown on the login page, so visitors can get in
  var DEMO = { email: 'demo@eternsbooks.com', password: 'Demo@1234' };
  var KEYS = { session: 'eb:session', booking: 'eb:booking', pending: 'eb:pending' };

  /* ---------- Safe storage (never throws in private mode) ---------- */
  function pickStorage() {
    try { var k = '__eb'; window.localStorage.setItem(k, '1'); window.localStorage.removeItem(k); return window.localStorage; } catch (e) { /* fall through */ }
    try { return window.sessionStorage; } catch (e) { return null; }
  }
  var backing = pickStorage();
  var store = {
    get: function (k) { try { return backing ? backing.getItem(k) : null; } catch (e) { return null; } },
    set: function (k, v) { try { if (backing) backing.setItem(k, v); return !!backing; } catch (e) { return false; } },
    remove: function (k) { try { if (backing) backing.removeItem(k); } catch (e) { /* ignore */ } }
  };
  function sessionGet(k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } }
  function sessionSet(k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  function sessionRemove(k) { try { window.sessionStorage.removeItem(k); } catch (e) { /* ignore */ } }

  /* ---------- Auth ---------- */
  function isAuthed() {
    var raw = store.get(KEYS.session);
    if (!raw) return false;
    try { var s = JSON.parse(raw); return !!s && s.email === DEMO.email; } catch (e) { return false; }
  }
  function login() { store.set(KEYS.session, JSON.stringify({ email: DEMO.email, t: Date.now() })); }
  function logout() { store.remove(KEYS.session); }

  // Only allow redirects to our own pages (prevents open redirects)
  function safeNext(raw) {
    return /^(index|about|blog|ticket|payment)\.html(#[A-Za-z0-9_-]*)?$/.test(raw || '') ? raw : 'index.html';
  }
  function nextTarget() { return safeNext(new URLSearchParams(window.location.search).get('next')); }

  var authed = isAuthed();

  if (root.hasAttribute('data-protected') && !authed) {
    window.location.replace('login.html?next=' + encodeURIComponent(PAGE_FILES[page] || 'index.html'));
    return;
  }
  if (page === 'login' && authed) {
    window.location.replace(nextTarget());
    return;
  }

  /* ---------- Demo data ---------- */
  var SHOWS = [
    { id: 'lagos-theatre', emoji: '🎭', title: 'Lagos Theatre Night', city: 'Lagos', venue: 'Grand Arts Theatre', date: '2024-12-19', time: '18:00', price: 10000 },
    { id: 'abuja-music', emoji: '🎤', title: 'Abuja Live Music', city: 'Abuja', venue: 'Unity Arena', date: '2024-12-26', time: '19:00', price: 15000 },
    { id: 'ph-film', emoji: '🎬', title: 'Port Harcourt Film Fest', city: 'Port Harcourt', venue: 'Riverside Cinema Hall', date: '2025-01-16', time: '16:00', price: 10000 },
    { id: 'jos-art', emoji: '🎨', title: 'Jos Art Exhibition', city: 'Jos', venue: 'Plateau Gallery', date: '2025-01-30', time: '11:00', price: 5500 },
    { id: 'ilorin-poetry', emoji: '✍️', title: 'Ilorin Poetry Slam', city: 'Ilorin', venue: 'Kwara Arts Hub', date: '2025-02-13', time: '17:00', price: 4500 },
    { id: 'kano-books', emoji: '📚', title: 'Kano Book Launch Night', city: 'Kano', venue: 'City Library Hall', date: '2025-02-27', time: '15:00', price: 5000 }
  ];

  function showById(id) {
    for (var i = 0; i < SHOWS.length; i++) if (SHOWS[i].id === id) return SHOWS[i];
    return null;
  }

  /* ---------- Helpers ---------- */
  function $(id) { return document.getElementById(id); }

  function make(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function fmtMoney(n) {
    n = Number(n);
    return isFinite(n) ? '₦' + n.toLocaleString('en-US') : '—';
  }

  function fmtDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!m) return '—';
    var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function readBooking() {
    var raw = store.get(KEYS.booking);
    if (!raw) return null;
    try {
      var b = JSON.parse(raw);
      if (b && typeof b.ref === 'string' && typeof b.show === 'string') return b;
    } catch (e) { /* ignore */ }
    return null;
  }

  /* ---------- Toasts and popups ---------- */
  function toast(message) {
    var region = $('toast-region');
    if (!region) return;
    var item = make('div', 'toast', message);
    region.appendChild(item);
    setTimeout(function () {
      item.classList.add('leaving');
      setTimeout(function () { item.remove(); }, 300);
    }, 3600);
  }

  function showPopup(title, message, icon) {
    var dlg = document.createElement('dialog');
    dlg.className = 'popup';
    dlg.setAttribute('aria-labelledby', 'popup-title');

    var body = make('div', 'dialog-body');
    body.appendChild(make('div', 'popup-icon', icon || '🚫'));
    var h = make('h2', '', title);
    h.id = 'popup-title';
    body.appendChild(h);
    body.appendChild(make('p', '', message));
    var ok = make('button', 'btn btn-primary', 'OK, got it');
    ok.type = 'button';
    body.appendChild(ok);
    dlg.appendChild(body);

    ok.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { dlg.remove(); });

    document.body.appendChild(dlg);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    ok.focus();
  }

  /* ---------- Shared UI ---------- */
  function initNav() {
    var toggle = document.querySelector('.hamburger');
    var links = $('nav-links');
    if (!toggle || !links) return;

    function set(open) {
      links.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', function () { set(!links.classList.contains('open')); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 768) set(false); });
  }

  function initAuthLink() {
    var link = document.querySelector('[data-auth-link]');
    if (!link) return;
    if (authed) {
      link.textContent = 'Logout';
      link.href = '#';
      link.className = 'btn btn-ghost btn-sm';
      link.addEventListener('click', function (e) {
        e.preventDefault();
        logout();
        window.location.href = 'index.html';
      });
    } else {
      link.href = 'login.html?next=' + encodeURIComponent(PAGE_FILES[page] || 'index.html');
    }
  }

  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length || !('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Stagger children of grids
    document.querySelectorAll('[data-stagger]').forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) { child.style.setProperty('--i', i); });
    });

    root.classList.add('js');
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add('in');
        observer.unobserve(el);
        // Remove the stagger delay afterwards so hover effects stay snappy
        setTimeout(function () { el.style.removeProperty('--i'); }, 1800);
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { observer.observe(el); });
  }

  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
  }

  /* ---------- Home ---------- */
  function initHero() {
    var heads = document.querySelectorAll('.rot-head > span');
    var subs = document.querySelectorAll('.rot-sub > span');
    if (heads.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function sync(list, index) {
      list.forEach(function (node, i) {
        node.classList.toggle('active', i === index);
        node.setAttribute('aria-hidden', String(i !== index));
      });
    }
    heads = Array.prototype.slice.call(heads);
    subs = Array.prototype.slice.call(subs);
    var index = 0;
    sync(heads, 0); sync(subs, 0);
    setInterval(function () {
      index = (index + 1) % heads.length;
      sync(heads, index); sync(subs, index);
    }, 3200);
  }

  function initTicker() {
    var track = document.querySelector('.ticker-track');
    if (!track || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    Array.prototype.slice.call(track.children).forEach(function (child) {
      var copy = child.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      track.appendChild(copy);
    });
  }

  function initBooking() {
    var grid = $('show-grid');
    var dlg = $('book-dialog');
    var form = $('book-form');
    if (!grid || !dlg || !form) return;

    var f = { name: $('bk-name'), email: $('bk-email'), phone: $('bk-phone'), qty: $('bk-qty') };
    var current = null;

    function qtyValue() {
      var n = parseInt(f.qty.value, 10);
      return isFinite(n) ? Math.min(10, Math.max(0, n)) : 0;
    }
    function updateTotal() {
      var n = qtyValue();
      $('bk-total').textContent = current && n >= 1 ? fmtMoney(current.price * n) : '—';
    }
    function setError(field, id, message) {
      $(id).textContent = message || '';
      if (message) field.setAttribute('aria-invalid', 'true'); else field.removeAttribute('aria-invalid');
      return !message;
    }

    function openBooking(show) {
      current = show;
      form.reset();
      f.qty.value = 1;
      [['name', 'err-name'], ['email', 'err-email'], ['phone', 'err-phone'], ['qty', 'err-qty']].forEach(function (p) { setError(f[p[0]], p[1], ''); });
      $('bk-title').textContent = show.title;
      $('bk-meta').textContent = show.city + ' · ' + fmtDate(show.date) + ' · ' + show.time;
      $('bk-unit').textContent = fmtMoney(show.price) + ' per ticket';
      updateTotal();
      if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
      f.name.focus();
    }

    function requestBooking(show) {
      if (!isAuthed()) {
        sessionSet(KEYS.pending, show.id);
        window.location.href = 'login.html?next=' + encodeURIComponent('index.html#tickets');
        return;
      }
      openBooking(show);
    }

    // Render ticket cards
    var frag = document.createDocumentFragment();
    SHOWS.forEach(function (show) {
      var card = make('article', 'glass show-card reveal');
      card.appendChild(make('div', 'show-emoji', show.emoji));
      card.appendChild(make('h3', '', show.title));
      var meta = make('ul', 'show-meta');
      meta.appendChild(make('li', '', '📍 ' + show.city + ' · ' + show.venue));
      meta.appendChild(make('li', '', '📅 ' + fmtDate(show.date) + ' · ' + show.time));
      card.appendChild(meta);

      var foot = make('div', 'show-foot');
      var price = make('div', 'price', fmtMoney(show.price));
      price.appendChild(make('small', '', 'per ticket'));
      foot.appendChild(price);
      var btn = make('button', 'btn btn-primary btn-sm', 'Get ticket');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Get ticket for ' + show.title);
      btn.addEventListener('click', function () { requestBooking(show); });
      foot.appendChild(btn);
      card.appendChild(foot);
      frag.appendChild(card);
    });
    grid.replaceChildren(frag);

    // Dialog controls
    function closeDialog() { dlg.close(); }
    $('bk-close').addEventListener('click', closeDialog);
    $('bk-cancel').addEventListener('click', closeDialog);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) closeDialog(); });

    f.qty.addEventListener('input', updateTotal);
    $('qty-minus').addEventListener('click', function () { f.qty.value = Math.max(1, (qtyValue() || 1) - 1); updateTotal(); });
    $('qty-plus').addEventListener('click', function () { f.qty.value = Math.min(10, (qtyValue() || 0) + 1); updateTotal(); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!current) return;

      var name = f.name.value.trim();
      var email = f.email.value.trim();
      var phone = f.phone.value.trim();
      var qty = parseInt(f.qty.value, 10);
      var digits = phone.replace(/\D/g, '');

      var okName = setError(f.name, 'err-name', name.length >= 2 ? '' : 'Please enter your full name.');
      var okEmail = setError(f.email, 'err-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Please enter a valid email address.');
      var okPhone = setError(f.phone, 'err-phone', digits.length >= 7 && digits.length <= 15 && /^[\d\s()+-]+$/.test(phone) ? '' : 'Please enter a valid phone number.');
      var okQty = setError(f.qty, 'err-qty', isFinite(qty) && qty >= 1 && qty <= 10 ? '' : 'Choose between 1 and 10 tickets.');

      if (!(okName && okEmail && okPhone && okQty)) {
        var firstBad = form.querySelector('[aria-invalid="true"]');
        if (firstBad) firstBad.focus();
        return;
      }

      var now = new Date();
      var stamp = now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0');
      var rand = Math.random().toString(36).slice(2, 7).toUpperCase();

      store.set(KEYS.booking, JSON.stringify({
        ref: 'EB-' + stamp + '-' + rand,
        showId: current.id, show: current.title, city: current.city, venue: current.venue,
        date: current.date, time: current.time,
        name: name, email: email, phone: phone,
        tickets: qty, unitPrice: current.price, total: current.price * qty,
        createdAt: now.toISOString()
      }));
      window.location.href = 'ticket.html';
    });

    // Resume a booking the visitor started before logging in
    if (isAuthed()) {
      var pendingId = sessionGet(KEYS.pending);
      if (pendingId) {
        sessionRemove(KEYS.pending);
        var pending = showById(pendingId);
        if (pending) {
          var tickets = $('tickets');
          if (tickets) tickets.scrollIntoView();
          setTimeout(function () { openBooking(pending); }, 400);
        }
      }
    }
  }

  function initSubscribe() {
    var form = $('subscribe-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      form.reset();
      toast('Thanks for subscribing! (Demo: no email is sent.)');
    });
  }

  /* ---------- Login ---------- */
  function initLogin() {
    var form = $('login-form');
    if (!form) return;

    var email = $('login-email');
    var password = $('login-password');
    var error = $('login-error');

    function fail(message) {
      error.textContent = message;
      error.hidden = false;
      error.classList.remove('shake');
      void error.offsetWidth; // restart the animation
      error.classList.add('shake');
      email.setAttribute('aria-invalid', 'true');
      password.setAttribute('aria-invalid', 'true');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var e1 = email.value.trim().toLowerCase();
      var p1 = password.value;

      if (!e1 || !p1) {
        fail('Please enter your email and password.');
        (e1 ? password : email).focus();
        return;
      }
      if (e1 !== DEMO.email || p1 !== DEMO.password) {
        fail('Incorrect email or password. Please use the demo details below.');
        password.value = '';
        password.focus();
        return;
      }
      login();
      window.location.replace(nextTarget());
    });

    [email, password].forEach(function (input) {
      input.addEventListener('input', function () {
        error.hidden = true;
        email.removeAttribute('aria-invalid');
        password.removeAttribute('aria-invalid');
      });
    });

    var pwToggle = $('pw-toggle');
    pwToggle.addEventListener('click', function () {
      var show = password.type === 'password';
      password.type = show ? 'text' : 'password';
      pwToggle.textContent = show ? 'Hide' : 'Show';
      pwToggle.setAttribute('aria-pressed', String(show));
    });

    $('use-demo').addEventListener('click', function () {
      email.value = DEMO.email;
      password.value = DEMO.password;
      error.hidden = true;
      password.focus();
    });

    document.querySelectorAll('[data-social]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-social');
        showPopup('Sign-in disabled', name + ' sign-in is disabled in this demo. Please use the demo email and password instead.', '🚫');
      });
    });
  }

  /* ---------- Blog ---------- */
  function initBlog() {
    var chips = document.querySelectorAll('[data-filter]');
    var posts = document.querySelectorAll('.post');
    if (!chips.length) return;

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var filter = chip.getAttribute('data-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
        posts.forEach(function (post) {
          post.hidden = !(filter === 'all' || post.getAttribute('data-category') === filter);
        });
      });
    });

    document.querySelectorAll('.post-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var more = $(btn.getAttribute('aria-controls'));
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open));
        btn.textContent = open ? 'Show less' : 'Read more';
        if (more) more.hidden = !open;
      });
    });
  }

  /* ---------- Ticket details ---------- */
  function initTicket() {
    var view = $('ticket-view');
    var empty = $('empty-state');
    if (!view || !empty) return;

    var b = readBooking();
    if (!b) { empty.hidden = false; return; }

    var set = function (id, value) { $(id).textContent = value; };
    set('t-show', b.show);
    set('t-ref', b.ref);
    set('t-venue', b.venue + ', ' + b.city);
    set('t-date', fmtDate(b.date));
    set('t-time', b.time || '—');
    set('t-name', b.name);
    set('t-email', b.email);
    set('t-phone', b.phone);
    set('t-qty', String(Number(b.tickets) || 0));
    set('t-unit', fmtMoney(b.unitPrice));
    set('t-total', fmtMoney(b.total));
    view.hidden = false;
  }

  /* ---------- Payment ---------- */
  function initPayment() {
    var view = $('pay-view');
    var empty = $('empty-state');
    if (!view || !empty) return;

    var b = readBooking();
    if (!b) { empty.hidden = false; return; }

    $('p-show').textContent = b.show;
    $('p-qty').textContent = String(Number(b.tickets) || 0);
    $('p-total').textContent = fmtMoney(b.total);
    view.hidden = false;

    document.querySelectorAll('[data-method]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        showPopup('Payment disabled', btn.getAttribute('data-method') + ' payment is disabled in this demo. No payment is taken.', '🚫');
      });
    });
  }

  /* ---------- Boot ---------- */
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn();
  }

  ready(function () {
    var region = make('div', 'toast-region');
    region.id = 'toast-region';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    document.body.appendChild(region);

    initNav();
    initAuthLink();
    initYear();

    if (page === 'home') { initHero(); initTicker(); initBooking(); initSubscribe(); }
    if (page === 'login') initLogin();
    if (page === 'blog') initBlog();
    if (page === 'ticket') initTicket();
    if (page === 'payment') initPayment();

    initReveal(); // last, so cards rendered above are picked up
  });
})();
