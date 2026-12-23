/* jakecushway.ca — site behaviour
   Nav pill, clocks, contact panel, reveal-on-scroll,
   work list (from window.PROJECTS), case-study drawer, previews, cursor, form. */
(function () {
  'use strict';

  var html = document.documentElement;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  var page = $('#page');
  var hero = $('#top');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  if (reduced) html.classList.add('reduced-motion');

  /* ---------------- Load state ---------------- */
  var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 700); })]).then(function () {
    requestAnimationFrame(function () { requestAnimationFrame(function () { html.classList.add('is-loaded'); }); });
  });

  /* ---------------- Nav scroll state + hero parallax ---------------- */
  var nav = $('#nav');
  var fallback = $('.hero__fallback');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || 0;
      if (nav) nav.classList.toggle('is-scrolled', y > 40);
      var hh = hero ? hero.offsetHeight : 0;
      html.classList.toggle('past-hero', hh > 0 && y > hh - 64);
      // hero.js owns #hero-canvas (in-scene dolly + opacity fade); only the no-WebGL gradient fallback is parallaxed here.
      if (!reduced && fallback && hh > 0 && y < hh * 1.3) {
        var p = y / hh;
        fallback.style.transform = 'translate3d(0,' + (y * 0.25).toFixed(1) + 'px,0)';
        fallback.style.opacity = clamp(1 - p / 1.2, 0, 1).toFixed(3);
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- Dialog manager (focus trap, Escape, inert) ---------------- */
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';
  var Dialog = { current: null };
  var hideTimers = new Map();

  function visibleFocusables(el) {
    return $$(FOCUSABLE, el).filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
  }
  function openDialog(el, opts) {
    opts = opts || {};
    if (Dialog.current && Dialog.current.el !== el) closeDialog({ immediate: true, skipRestore: true });
    if (Dialog.current && Dialog.current.el === el) return;
    clearTimeout(hideTimers.get(el));
    var restore = opts.restore || document.activeElement;
    el.hidden = false;
    (opts.extra || []).forEach(function (x) { clearTimeout(hideTimers.get(x)); x.hidden = false; });
    // two frames so the transition from the hidden state runs
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      el.classList.add('is-open');
      (opts.extra || []).forEach(function (x) { x.classList.add('is-open'); });
    }); });
    html.classList.add('no-scroll');
    if (page) { page.inert = true; page.setAttribute('aria-hidden', 'true'); }
    var trap = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeDialog(); return; }
      if (e.key !== 'Tab') return;
      var f = visibleFocusables(el);
      if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !el.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', trap);
    Dialog.current = { el: el, extra: opts.extra || [], restore: restore, trap: trap, onClose: opts.onClose, opener: opts.opener };
    if (opts.opener) opts.opener.setAttribute('aria-expanded', 'true');
    setTimeout(function () {
      var target = opts.initialFocus ? (typeof opts.initialFocus === 'string' ? $(opts.initialFocus, el) : opts.initialFocus) : null;
      if (!target) target = visibleFocusables(el)[0] || el;
      try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
    }, 60);
  }
  function closeDialog(o) {
    o = o || {};
    var d = Dialog.current;
    if (!d) return;
    Dialog.current = null;
    document.removeEventListener('keydown', d.trap);
    if (d.opener) d.opener.setAttribute('aria-expanded', 'false');
    var all = [d.el].concat(d.extra);
    all.forEach(function (x) { x.classList.remove('is-open'); });
    var finish = function () { all.forEach(function (x) { x.hidden = true; }); };
    if (o.immediate) finish();
    else all.forEach(function (x) { hideTimers.set(x, setTimeout(function () { x.hidden = true; }, 520)); });
    html.classList.remove('no-scroll');
    if (page) { page.inert = false; page.removeAttribute('aria-hidden'); }
    if (typeof d.onClose === 'function') d.onClose();
    if (!o.skipRestore && d.restore && typeof d.restore.focus === 'function') {
      try { d.restore.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  function scrollToHash(hash, cb) {
    var target = hash && hash !== '#' ? $(hash) : null;
    if (!target) return;
    try { history.pushState(null, '', hash); } catch (e) {}
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (cb) setTimeout(cb, reduced ? 50 : 750);
  }

  /* ---------------- Nav pill: mark the section in view ---------------- */
  var navLinks = $$('[data-nav-link]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('is-current', on);
          if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var sec = $(a.getAttribute('href')); if (sec) navIO.observe(sec); });
    // Back at the top, in the hero, no section is current.
    window.addEventListener('scroll', function () {
      if ((window.scrollY || 0) < 200) navLinks.forEach(function (a) { a.classList.remove('is-current'); a.removeAttribute('aria-current'); });
    }, { passive: true });
  }

  /* ---------------- Day / night ---------------- */
  var themeToggle = $('#theme-toggle');
  if (themeToggle) {
    var setTheme = function (day, save) {
      if (day) html.setAttribute('data-theme', 'day'); else html.removeAttribute('data-theme');
      themeToggle.setAttribute('aria-pressed', day ? 'true' : 'false');
      var meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', day ? '#ffffff' : '#000000');
      if (save) { try { if (day) localStorage.setItem('jc.theme', 'day'); else localStorage.removeItem('jc.theme'); } catch (e) {} }
    };
    setTheme(html.getAttribute('data-theme') === 'day', false);
    themeToggle.addEventListener('click', function () { setTheme(html.getAttribute('data-theme') !== 'day', true); });
  }

  /* ---------------- Local weather ----------------
     One click asks the browser where the visitor is, reads the current conditions from Open-Meteo
     (no key, no account) and hands them to the hero scene. A second click puts the scene back. */
  var wxBtn = $('#weather-toggle'), wxLabel = $('#weather-label');
  if (wxBtn) {
    var WX_FALLBACK = { lat: 48.43, lon: -123.37, name: 'Victoria' };   // used when location is refused or unavailable
    var wxOn = false, wxBusy = false;
    var wxKind = function (code) {
      if (code >= 95) return 'storm';
      if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
      if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
      if (code === 45 || code === 48) return 'fog';
      if (code === 2 || code === 3) return 'cloudy';
      return 'clear';
    };
    var WX_WORDS = { storm: 'Storm', snow: 'Snow', rain: 'Rain', fog: 'Fog', cloudy: 'Cloudy', clear: 'Clear' };
    var heroCtl = function () { var c = $('#hero-canvas'); return c && c.__hero; };
    var wxLocate = function () {
      return new Promise(function (resolve) {
        if (!navigator.geolocation) return resolve(WX_FALLBACK);
        navigator.geolocation.getCurrentPosition(
          // Two decimals (about a kilometre) is plenty for weather.
          function (pos) { resolve({ lat: Math.round(pos.coords.latitude * 100) / 100, lon: Math.round(pos.coords.longitude * 100) / 100 }); },
          function () { resolve(WX_FALLBACK); },
          { enableHighAccuracy: false, timeout: 8000, maximumAge: 30 * 60 * 1000 }
        );
      });
    };
    var wxSet = function (text, title) {
      if (wxLabel) wxLabel.textContent = text;
      wxBtn.setAttribute('aria-pressed', wxOn ? 'true' : 'false');
      wxBtn.setAttribute('title', title);
      wxBtn.setAttribute('aria-label', title);
    };
    var wxIdleTitle = 'Match the scene to your local weather';
    wxBtn.addEventListener('click', function () {
      if (wxBusy) return;
      if (wxOn) {
        wxOn = false;
        var h0 = heroCtl(); if (h0 && h0.setWeather) h0.setWeather(null);
        wxSet('', wxIdleTitle);
        return;
      }
      wxBusy = true; wxBtn.setAttribute('aria-busy', 'true');
      var fahrenheit = /^en-US\b/.test(navigator.language || '');
      var place;
      wxLocate().then(function (loc) {
        place = loc;
        return fetch('https://api.open-meteo.com/v1/forecast?latitude=' + loc.lat + '&longitude=' + loc.lon +
          '&current=temperature_2m,weather_code,is_day,wind_speed_10m' + (fahrenheit ? '&temperature_unit=fahrenheit' : ''));
      }).then(function (r) {
        if (!r.ok) throw new Error('weather ' + r.status);
        return r.json();
      }).then(function (d) {
        var c = d && d.current;
        if (!c || typeof c.weather_code !== 'number') throw new Error('weather: no data');
        var kind = wxKind(c.weather_code), day = c.is_day !== 0;
        var word = kind === 'clear' && !day ? 'Clear night' : WX_WORDS[kind];
        var temp = Math.round(c.temperature_2m) + '°';
        wxOn = true;
        var h = heroCtl(); if (h && h.setWeather) h.setWeather({ kind: kind, isDay: day, wind: +c.wind_speed_10m || 0 });
        var where = place.name ? 'in ' + place.name : 'where you are';
        wxSet(temp + ' ' + word, word + ', ' + temp + (fahrenheit ? 'F ' : 'C ') + where + (place.name ? ' (your location was not available)' : '') + '. Click to switch off.');
      }).catch(function () {
        wxOn = false;
        wxSet('', 'Weather is not available right now. Click to try again.');
      }).then(function () { wxBusy = false; wxBtn.removeAttribute('aria-busy'); });
    });
  }

  /* ---------------- Contact panel ---------------- */
  var panel = $('#contact-panel');
  var panelBackdrop = $('#panel-backdrop');
  var contactOpen = $('#contact-open');
  function openPanel() {
    openDialog(panel, { opener: contactOpen, extra: panelBackdrop ? [panelBackdrop] : [], initialFocus: '#panel-close' });
  }
  if (panel && contactOpen) {
    contactOpen.addEventListener('click', openPanel);
    $('#panel-close').addEventListener('click', function () { closeDialog(); });
    if (panelBackdrop) panelBackdrop.addEventListener('click', function () { closeDialog(); });
    var copyBtn = $('#copy-email');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var val = copyBtn.getAttribute('data-copy') || '';
        var done = function () {
          copyBtn.textContent = 'Copied';
          copyBtn.classList.add('is-active');
          setTimeout(function () { copyBtn.textContent = 'Copy'; copyBtn.classList.remove('is-active'); }, 1500);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(val).then(done, done);
        else {
          var ta = document.createElement('textarea'); ta.value = val; ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (e) {}
          document.body.removeChild(ta); done();
        }
      });
    }
    var sendBtn = $('#panel-send');
    if (sendBtn) {
      sendBtn.addEventListener('click', function () {
        closeDialog({ skipRestore: true });
        setTimeout(function () {
          scrollToHash('#contact', function () {
            var name = $('#f-name');
            if (name) { try { name.focus({ preventScroll: true }); } catch (e) { name.focus(); } }
          });
        }, 80);
      });
    }
  }

  /* ---------------- Clocks ---------------- */
  var fmtCache = {};
  function fmt(tz, kind) {
    var key = (tz || 'local') + '|' + kind;
    if (fmtCache[key] === undefined) {
      var opts = { hour: 'numeric', minute: '2-digit', hour12: true };
      if (kind === 'seconds') { opts.second = '2-digit'; opts.timeZoneName = 'short'; }
      if (tz && tz !== 'local') opts.timeZone = tz;
      try { fmtCache[key] = new Intl.DateTimeFormat('en-US', opts); }
      catch (e) { delete opts.timeZone; try { fmtCache[key] = new Intl.DateTimeFormat('en-US', opts); } catch (e2) { fmtCache[key] = null; } }
    }
    var f = fmtCache[key];
    if (!f) { var d = new Date(); return d.getHours() + ':' + pad2(d.getMinutes()); }
    return f.format(new Date()).replace(/ /g, ' ');
  }
  var heroClock = $('#hero-clock');
  var footerClock = $('#footer-clock');
  var cityRows = $$('#city-clocks li');
  function tickFast() { if (heroClock) heroClock.textContent = fmt('America/Vancouver', 'seconds'); }
  function tickSlow() {
    var short = fmt('America/Vancouver', 'short');
    if (footerClock) { footerClock.textContent = short; footerClock.setAttribute('datetime', new Date().toISOString()); }
    cityRows.forEach(function (li) {
      var t = $('time', li); if (!t) return;
      var tz = li.getAttribute('data-tz');
      t.textContent = fmt(tz === 'local' ? null : tz, 'short');
    });
  }
  tickFast(); tickSlow();
  setInterval(tickFast, 1000);
  setInterval(tickSlow, 5000);

  /* ---------------- Projects ---------------- */
  var PROJECTS = Array.isArray(window.PROJECTS) ? window.PROJECTS.slice() : [];
  if (!PROJECTS.length) console.warn('[site] window.PROJECTS is missing or empty.');
  var CATEGORY_ORDER = ['Audio', 'Tools', 'Client work', 'Product', 'Experiments'];
  var HERO_ORDER = ['city-square', 'reprise', 'python-bug-drills', 'parola', 'vantage-saunas', 'mathine', 'dancing-thunes', 'bedroom-studio', 'sideproj', 'ai-photobooth'];
  var bySlug = {};
  PROJECTS.forEach(function (p) { bySlug[p.slug] = p; });

  /* A visitor's own order (set by dragging) lives in their browser. projects-data.js is the default. */
  var ORDER_KEY = 'jc.projectOrder.v1';
  var DEFAULT_PROJECTS = PROJECTS.slice();
  // Feature sections: [{ id, title, note, projects }]. Unknown slugs are skipped.
  var FEATURE_SECTIONS = (window.FEATURE_SECTIONS || []).map(function (sec) {
    return { id: sec.id, title: sec.title, note: sec.note || '', projects: (sec.slugs || []).map(function (sl) { return bySlug[sl]; }).filter(Boolean) };
  }).filter(function (sec) { return sec.projects.length; });
  function readOrder() {
    try { var o = JSON.parse(localStorage.getItem(ORDER_KEY) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
  }
  function writeOrder(o) {
    try { if (o.list || o.featured) localStorage.setItem(ORDER_KEY, JSON.stringify(o)); else localStorage.removeItem(ORDER_KEY); } catch (e) {}
  }
  // Saved slugs first, in their saved order. A project added since then slots in at its default position.
  function withSavedOrder(defaults, saved) {
    if (!Array.isArray(saved)) return defaults.slice();
    var out = [];
    saved.forEach(function (s) { var p = bySlug[s]; if (p && defaults.indexOf(p) !== -1 && out.indexOf(p) === -1) out.push(p); });
    defaults.forEach(function (p, i) { if (out.indexOf(p) === -1) out.splice(Math.min(i, out.length), 0, p); });
    return out;
  }
  var savedOrder = readOrder();
  PROJECTS = withSavedOrder(DEFAULT_PROJECTS, savedOrder.list);

  function imgSrc(p, small) { return small ? (p.imageSmall || p.image) : (p.image || p.imageSmall); }
  function hasImage(p) { return !!(p.image || p.imageSmall); }
  function mediaHTML(p, small, lazy, sizes) {
    if (!hasImage(p)) return '<div class="ph" aria-hidden="true">' + esc(p.title) + '</div>';
    var srcset = (sizes && p.image && p.imageSmall) ? ' srcset="' + esc(p.imageSmall) + ' 800w, ' + esc(p.image) + ' 1600w" sizes="' + esc(sizes) + '"' : '';
    return '<img src="' + esc(imgSrc(p, small)) + '"' + srcset + ' alt="' + esc(p.imageAlt || p.title) + '" width="' + (p.imageW || 1600) + '" height="' + (p.imageH || 1000) + '"' +
      (lazy ? ' loading="lazy"' : '') + ' decoding="async" data-ph="' + esc(p.title) + '">';
  }
  // Extra images shown in the case drawer: p.gallery = [{ image, imageSmall, alt, caption }]
  function galleryHTML(p) {
    var g = p.gallery || [];
    if (!g.length) return '';
    return '<p class="mono label case__section-label">Gallery</p><div class="case__gallery">' + g.map(function (it) {
      var full = it.image || it.imageSmall;
      return '<figure><a href="' + esc(full) + '" target="_blank" rel="noopener" data-cursor="open">' +
        '<img src="' + esc(it.imageSmall || full) + '" alt="' + esc(it.alt || it.caption || p.title) + '" width="800" height="500" loading="lazy" decoding="async"></a>' +
        (it.caption ? '<figcaption>' + esc(it.caption) + '</figcaption>' : '') + '</figure>';
    }).join('') + '</div>';
  }
  function buildLabel(p) { return p.build === 'hand-built' ? 'Hand-built' : ''; }
  function yearRange() {
    var min = Infinity, max = -Infinity;
    PROJECTS.forEach(function (p) {
      var s = String(p.year || '');
      var m = s.match(/\d{4}/g) || [];
      m.forEach(function (y) { y = +y; min = Math.min(min, y); max = Math.max(max, y); });
      var tail = s.match(/\d{4}\s*[–-]\s*(\d{2})\b/);
      if (tail) { var y2 = +(String(min).slice(0, 2) + tail[1]); max = Math.max(max, y2); }
    });
    return isFinite(min) ? (min === max ? String(min) : min + ' — ' + max) : '';
  }

  // Graceful image failure → placeholder panel
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-ph')) return;
    var ph = document.createElement('div');
    ph.className = 'ph'; ph.setAttribute('aria-hidden', 'true'); ph.textContent = img.getAttribute('data-ph');
    if (img.parentNode) img.parentNode.replaceChild(ph, img);
  }, true);

  /* Hero pills */
  var heroPillList = $('#hero-pills');
  var heroPreview = $('#hero-preview');
  var heroPreviewImg = $('#hero-preview-img');
  if (heroPillList) {
    var pillProjects = HERO_ORDER.map(function (s) { return bySlug[s]; }).filter(Boolean)
      .concat(PROJECTS.filter(function (p) { return p.heroPill && HERO_ORDER.indexOf(p.slug) === -1; }));
    var frag = document.createDocumentFragment();
    pillProjects.forEach(function (p, i) {
      var li = document.createElement('li'); li.style.setProperty('--i', i);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.textContent = p.title;
      b.setAttribute('data-slug', p.slug); b.setAttribute('data-cursor', 'open');
      b.addEventListener('click', function () { if (heroPreview) heroPreview.classList.remove('is-visible'); openCase(p.slug, b); });
      if (finePointer && !reduced && hasImage(p)) {
        var show = function () {
          heroPreviewImg.src = imgSrc(p, true);
          var hr = hero.getBoundingClientRect(), br = b.getBoundingClientRect();
          var left = br.right - hr.left + 24;
          var top = clamp(br.top - hr.top + br.height / 2 - 75, 96, hr.height - 150 - 96);
          heroPreview.style.left = left + 'px'; heroPreview.style.top = top + 'px';
          heroPreview.classList.add('is-visible');
        };
        var hide = function () { heroPreview.classList.remove('is-visible'); };
        b.addEventListener('pointerenter', show); b.addEventListener('focus', function () { if (b.matches(':focus-visible')) show(); });
        b.addEventListener('pointerleave', hide); b.addEventListener('blur', hide);
      }
      li.appendChild(b); frag.appendChild(li);
    });
    var allLi = document.createElement('li'); allLi.style.setProperty('--i', pillProjects.length);
    var allA = document.createElement('a'); allA.className = 'pill'; allA.href = '#work'; allA.setAttribute('data-cursor', 'open');
    allA.innerHTML = 'All work <span aria-hidden="true">↓</span>';
    allLi.appendChild(allA); frag.appendChild(allLi);
    heroPillList.appendChild(frag);
  }

  /* Feature sections: one titled grid of large cards each */
  var featuredWrap = $('#featured-sections');
  var featuredGrids = [];   // [{ id, el, defaults }]
  if (featuredWrap) {
    var savedFeatured = savedOrder.featured && !Array.isArray(savedOrder.featured) ? savedOrder.featured : {};
    FEATURE_SECTIONS.forEach(function (sec, n) {
      var featured = withSavedOrder(sec.projects, savedFeatured[sec.id]);
      var headId = 'featured-title-' + sec.id;
      var head = document.createElement('div'); head.className = 'wrap featured-head reveal';
      head.innerHTML = '<h3 class="featured-head__title" id="' + esc(headId) + '"><span class="mono label">' + (n < 9 ? '0' : '') + (n + 1) + '</span>' + esc(sec.title) + '</h3>' +
        (sec.note ? '<p class="mono label">' + esc(sec.note) + '</p>' : '');
      var grid = document.createElement('ul'); grid.className = 'wrap featured'; grid.setAttribute('aria-labelledby', headId);
      // Rows of three when the count divides by three; otherwise pairs, so four cards sit 2 x 2.
      var pairs = featured.length % 3 !== 0;
      grid.classList.toggle('featured--pairs', pairs);
      var cardSizes = '(max-width: 640px) calc(100vw - 32px), ' + (pairs ? '50vw' : '(max-width: 1100px) 50vw, 33vw');
      featured.forEach(function (p, i) {
        var li = document.createElement('li'); li.className = 'reveal'; li.style.setProperty('--i', i);
        li.innerHTML =
          '<button type="button" class="card" data-slug="' + esc(p.slug) + '" data-cursor="view" aria-label="Open case study: ' + esc(p.title) + '">' +
            '<span class="card__media">' + mediaHTML(p, false, true, cardSizes) + '</span>' +
            '<span class="card__caption"><span class="card__title">' + esc(p.title) + '</span><span class="card__year mono label">' + esc(p.year) + '</span>' +
            '<span class="card__kicker">' + esc(p.kicker) + '</span></span>' +
          '</button>';
        grid.appendChild(li);
      });
      featuredWrap.appendChild(head); featuredWrap.appendChild(grid);
      featuredGrids.push({ id: sec.id, el: grid, defaults: sec.projects });
    });
    featuredWrap.addEventListener('click', function (e) {
      var b = e.target.closest('.card'); if (b) openCase(b.getAttribute('data-slug'), b);
    });
  }

  /* Count label */
  var countEl = $('#work-count');
  var range = yearRange();
  function setCount(visible) {
    if (!countEl) return;
    var n = PROJECTS.length;
    var txt = (visible == null || visible === n) ? (n + ' Project' + (n === 1 ? '' : 's')) : (visible + ' of ' + n + ' Projects');
    countEl.textContent = (range ? range + ' · ' : '') + txt;
  }
  setCount();

  /* Filters */
  var filtersEl = $('#filters');
  var activeFilter = 'All';
  if (filtersEl) {
    var cats = [];
    CATEGORY_ORDER.forEach(function (c) { if (PROJECTS.some(function (p) { return p.category === c; })) cats.push(c); });
    PROJECTS.forEach(function (p) { if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category); });
    ['All'].concat(cats).forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.textContent = c;
      b.setAttribute('data-filter', c); b.setAttribute('aria-pressed', c === 'All' ? 'true' : 'false'); b.setAttribute('data-cursor', 'open');
      b.addEventListener('click', function () { applyFilter(c === activeFilter && c !== 'All' ? 'All' : c); });
      filtersEl.appendChild(b);
    });
  }
  function applyFilter(cat) {
    activeFilter = cat;
    $$('[data-filter]', filtersEl).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-filter') === cat ? 'true' : 'false'); });
    var visible = 0;
    $$('#work-list .row').forEach(function (row) {
      var match = cat === 'All' || row.getAttribute('data-category') === cat;
      if (match) {
        visible++;
        if (row.hidden) { row.classList.add('is-leaving'); row.hidden = false; void row.offsetHeight; }
        row.classList.remove('is-leaving');
      } else if (!row.hidden) {
        row.classList.add('is-leaving');
        setTimeout(function () { if (row.classList.contains('is-leaving')) row.hidden = true; }, reduced ? 0 : 260);
      }
    });
    setCount(visible);
  }

  /* Work list rows */
  var workList = $('#work-list');
  if (workList) {
    var frag2 = document.createDocumentFragment();
    PROJECTS.forEach(function (p, i) {
      var li = document.createElement('li');
      li.className = 'row reveal'; li.id = 'row-' + p.slug; li.style.setProperty('--i', i % 6);
      li.setAttribute('data-category', p.category || ''); li.setAttribute('data-slug', p.slug);
      var badge = buildLabel(p);
      li.innerHTML =
        '<button type="button" class="row__btn" data-cursor="view" aria-label="Open case study: ' + esc(p.title) + '">' +
          '<span class="row__title"><span>' + esc(p.title) + '</span>' + (badge ? '<span class="row__badge mono">' + esc(badge) + '</span>' : '') + '</span>' +
          '<span class="row__kicker">' + esc(p.kicker) + '</span>' +
          '<span class="row__tags">' + (p.tags || []).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</span>' +
          '<span class="row__meta"><span class="mono">' + esc(p.year) + '</span><span class="row__arrow" aria-hidden="true">↗</span></span>' +
        '</button>';
      frag2.appendChild(li);
    });
    workList.appendChild(frag2);
    workList.addEventListener('click', function (e) {
      var b = e.target.closest('.row__btn'); if (!b) return;
      openCase(b.parentNode.getAttribute('data-slug'), b);
    });
  }

  /* Cursor-following row preview */
  var rowPreview = $('#row-preview');
  var rowPreviewImg = $('#row-preview-img');
  if (workList && rowPreview && finePointer && !reduced) {
    var pv = { x: 0, y: 0, tx: 0, ty: 0, on: false, raf: 0 };
    var loop = function () {
      pv.x += (pv.tx - pv.x) * 0.12; pv.y += (pv.ty - pv.y) * 0.12;
      rowPreview.style.transform = 'translate3d(' + pv.x.toFixed(1) + 'px,' + pv.y.toFixed(1) + 'px,0)';
      if (pv.on || Math.abs(pv.tx - pv.x) > 0.5) pv.raf = requestAnimationFrame(loop); else pv.raf = 0;
    };
    var setTarget = function (e) {
      pv.tx = clamp(e.clientX + 28, 8, window.innerWidth - 328);
      pv.ty = clamp(e.clientY - 100, 8, window.innerHeight - 208);
    };
    workList.addEventListener('pointerover', function (e) {
      var row = e.target.closest('.row'); if (!row || e.pointerType === 'touch') return;
      var p = bySlug[row.getAttribute('data-slug')];
      if (!p || !hasImage(p)) { rowPreview.classList.remove('is-visible'); pv.on = false; return; }
      if (rowPreviewImg.getAttribute('src') !== imgSrc(p, true)) rowPreviewImg.src = imgSrc(p, true);
      setTarget(e);
      if (!pv.on) { pv.x = pv.tx; pv.y = pv.ty; }
      pv.on = true; rowPreview.classList.add('is-visible');
      if (!pv.raf) pv.raf = requestAnimationFrame(loop);
    });
    workList.addEventListener('pointermove', function (e) { if (pv.on) setTarget(e); });
    workList.addEventListener('pointerleave', function () { pv.on = false; rowPreview.classList.remove('is-visible'); });
  }

  /* ---------------- Drag to reorder ---------------- */
  // Pointer-driven sorting for a list or grid of <li>. A mouse drag starts after a few pixels of
  // movement; on touch it starts after a short press-and-hold, so swiping still scrolls the page.
  // A plain click or tap is untouched and still opens the case study.
  var sorting = null;
  function slugOf(li) { var el = li.hasAttribute('data-slug') ? li : $('[data-slug]', li); return el ? el.getAttribute('data-slug') : ''; }
  function visibleItems(container) { return Array.prototype.filter.call(container.children, function (el) { return !el.hidden; }); }
  // Run a DOM change and slide every other item from where it was to where it ends up.
  function flip(container, mutate, skip) {
    if (reduced) { mutate(); return; }
    var els = visibleItems(container).filter(function (el) { return el !== skip; });
    var first = els.map(function (el) { return el.getBoundingClientRect(); });
    mutate();
    els.forEach(function (el, i) {
      el.style.transition = 'none'; el.style.transform = '';
      var last = el.getBoundingClientRect();
      var dx = first[i].left - last.left, dy = first[i].top - last.top;
      if (!dx && !dy) { el.style.transition = ''; return; }
      el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      void el.offsetWidth;
      el.style.transition = 'transform .24s cubic-bezier(.22, 1, .36, 1)';
      el.style.transform = '';
      clearTimeout(el._flipTimer);
      el._flipTimer = setTimeout(function () { el.style.transition = ''; }, 280);
    });
  }
  function makeSortable(container, opts) {
    var axisY = opts.axis === 'y';
    var pending = null; // pointer is down on an item, drag not started yet
    var st = null;      // the drag in progress

    function place() {
      var r = st.el.getBoundingClientRect();
      var lx = r.left - st.tx, ly = r.top - st.ty; // where the item sits in the layout, ignoring our offset
      st.tx = axisY ? 0 : st.px - st.gx - lx;
      st.ty = st.py - st.gy - ly;
      st.el.style.transform = 'translate3d(' + st.tx.toFixed(1) + 'px,' + st.ty.toFixed(1) + 'px,0)';
      return { left: lx, top: ly };
    }
    function reorder() {
      if (performance.now() < st.cool) return;
      var els = visibleItems(container), from = els.indexOf(st.el), over = null, r = null;
      for (var i = 0; i < els.length; i++) {
        if (els[i] === st.el) continue;
        r = els[i].getBoundingClientRect();
        if (st.py >= r.top && st.py <= r.bottom && (axisY || (st.px >= r.left && st.px <= r.right))) { over = els[i]; break; }
      }
      if (!over) return;
      var to = els.indexOf(over), home = place();
      // Only swap once the pointer is past the middle of the item it is over, so two items of
      // different sizes cannot flick back and forth.
      var sameRow = !axisY && Math.abs(r.top - home.top) < r.height / 2;
      var pos = sameRow ? st.px : st.py, mid = sameRow ? (r.left + r.right) / 2 : (r.top + r.bottom) / 2;
      if (to > from ? pos < mid : pos > mid) return;
      flip(container, function () { container.insertBefore(st.el, to > from ? over.nextSibling : over); }, st.el);
      st.cool = performance.now() + 180;
      st.changed = true;
      place();
    }
    function edgeScroll() {
      if (!st) return;
      var edge = 90, max = 16, d = 0;
      if (st.py < edge) d = -max * (1 - Math.max(st.py, 0) / edge);
      else if (st.py > window.innerHeight - edge) d = max * (1 - Math.max(window.innerHeight - st.py, 0) / edge);
      if (d) { window.scrollTo({ top: (window.scrollY || 0) + d, behavior: 'instant' }); place(); reorder(); }
      st.raf = requestAnimationFrame(edgeScroll);
    }
    function begin() {
      var p = pending; pending = null;
      clearTimeout(p.timer);
      var r = p.el.getBoundingClientRect();
      st = { el: p.el, id: p.id, px: p.x, py: p.y, gx: p.sx - r.left, gy: p.sy - r.top, tx: 0, ty: 0, cool: 0, changed: false, raf: 0 };
      sorting = st;
      clearTimeout(st.el._flipTimer);
      st.el.style.transition = 'none';
      st.el.classList.add('is-dragging');
      html.classList.add('is-sorting');
      if (cursorLabel) cursorLabel.textContent = 'Move';
      place();
      st.raf = requestAnimationFrame(edgeScroll);
    }
    function end(cancelled) {
      if (pending) { clearTimeout(pending.timer); pending = null; }
      if (!st) return;
      var s = st; st = null; sorting = null;
      cancelAnimationFrame(s.raf);
      html.classList.remove('is-sorting');
      s.el.style.transition = reduced ? 'none' : 'transform .24s cubic-bezier(.22, 1, .36, 1)';
      s.el.style.transform = '';
      setTimeout(function () { s.el.classList.remove('is-dragging'); s.el.style.transition = ''; }, reduced ? 0 : 260);
      // The pointer was released over the item: swallow the click that follows so the drag does not also open it.
      var swallow = function (e) { e.preventDefault(); e.stopPropagation(); };
      window.addEventListener('click', swallow, true);
      setTimeout(function () { window.removeEventListener('click', swallow, true); }, 60);
      if (s.changed && !cancelled) opts.onChange();
    }

    container.addEventListener('pointerdown', function (e) {
      if (st || pending || (e.pointerType === 'mouse' && e.button !== 0)) return;
      var el = e.target.closest ? e.target.closest('li') : null;
      while (el && el.parentNode !== container) el = el.parentNode && el.parentNode.closest ? el.parentNode.closest('li') : null;
      if (!el) return;
      pending = { el: el, id: e.pointerId, touch: e.pointerType === 'touch', sx: e.clientX, sy: e.clientY, x: e.clientX, y: e.clientY, timer: 0 };
      if (pending.touch) pending.timer = setTimeout(function () { if (pending) begin(); }, 320);
    });
    document.addEventListener('pointermove', function (e) {
      if (pending && e.pointerId === pending.id) {
        pending.x = e.clientX; pending.y = e.clientY;
        var far = Math.abs(e.clientX - pending.sx) + Math.abs(e.clientY - pending.sy);
        if (pending.touch) { if (far > 10) { clearTimeout(pending.timer); pending = null; } } // a swipe: let the page scroll
        else if (far > 6) begin();
      }
      if (st && e.pointerId === st.id) { st.px = e.clientX; st.py = e.clientY; place(); reorder(); }
    }, { passive: true });
    var release = function (e) {
      if (pending && e.pointerId === pending.id) { clearTimeout(pending.timer); pending = null; }
      if (st && e.pointerId === st.id) end(e.type === 'pointercancel');
    };
    document.addEventListener('pointerup', release);
    document.addEventListener('pointercancel', release);
    // While an item is held on a touch screen, the finger moves the item, not the page.
    document.addEventListener('touchmove', function (e) { if (st) e.preventDefault(); }, { passive: false });
    container.addEventListener('contextmenu', function (e) { if (st || (pending && pending.touch)) e.preventDefault(); });
    container.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // Keyboard: Alt + arrow keys move the focused item one place.
    container.addEventListener('keydown', function (e) {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      var back = e.key === 'ArrowUp' || e.key === 'ArrowLeft', fwd = e.key === 'ArrowDown' || e.key === 'ArrowRight';
      if (!back && !fwd) return;
      var el = e.target.closest('li');
      while (el && el.parentNode !== container) el = el.parentNode.closest('li');
      if (!el) return;
      var els = visibleItems(container), i = els.indexOf(el), other = els[i + (back ? -1 : 1)];
      e.preventDefault();
      if (!other) return;
      flip(container, function () { container.insertBefore(el, back ? other : other.nextSibling); });
      if (e.target.focus) e.target.focus({ preventScroll: true });
      el.scrollIntoView({ block: 'nearest' });
      opts.onChange();
    });
  }

  var orderReset = $('#order-reset');
  var slugsIn = function (el) { return Array.prototype.map.call(el.children, slugOf); };
  function isDefaultOrder() {
    var listNow = PROJECTS.map(function (p) { return p.slug; });
    return featuredGrids.every(function (g) { return slugsIn(g.el).join() === g.defaults.map(function (p) { return p.slug; }).join(); }) &&
      listNow.join() === DEFAULT_PROJECTS.map(function (p) { return p.slug; }).join();
  }
  function saveOrder() {
    if (workList) {
      // Keep PROJECTS in step with the rows, so the drawer's Previous / Next follow the order on screen.
      var rank = {};
      Array.prototype.forEach.call(workList.children, function (li, i) { rank[slugOf(li)] = i; });
      PROJECTS.sort(function (a, b) { return rank[a.slug] - rank[b.slug]; });
    }
    var isDefault = isDefaultOrder();
    var featuredNow = {};
    featuredGrids.forEach(function (g) { featuredNow[g.id] = slugsIn(g.el); });
    writeOrder(isDefault ? {} : { list: PROJECTS.map(function (p) { return p.slug; }), featured: featuredNow });
    if (orderReset) orderReset.hidden = isDefault;
  }
  featuredGrids.forEach(function (g) { makeSortable(g.el, { onChange: saveOrder }); });
  if (workList) makeSortable(workList, { axis: 'y', onChange: saveOrder });
  if (orderReset) {
    orderReset.hidden = isDefaultOrder();
    orderReset.addEventListener('click', function () {
      var restore = function (container, defaults) {
        if (!container) return;
        var bySlugEl = {};
        Array.prototype.forEach.call(container.children, function (li) { bySlugEl[slugOf(li)] = li; });
        flip(container, function () { defaults.forEach(function (p) { if (bySlugEl[p.slug]) container.appendChild(bySlugEl[p.slug]); }); });
      };
      featuredGrids.forEach(function (g) { restore(g.el, g.defaults); });
      restore(workList, DEFAULT_PROJECTS);
      saveOrder();
    });
  }

  /* ---------------- Case-study drawer ---------------- */
  var drawer = $('#case');
  var drawerPanel = $('#case-panel');
  var drawerContent = $('#case-content');
  var drawerCrumb = $('#case-crumb');
  var drawerOpen = false;
  var openedViaPush = false;
  var currentSlug = null;

  function renderCase(p) {
    var idx = PROJECTS.indexOf(p);
    var prev = PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
    var next = PROJECTS[(idx + 1) % PROJECTS.length];
    var links = p.links || {};
    // A project can list its own buttons ({ label, href, primary }) in links.actions; otherwise live + repo.
    var actions = links.actions || [
      links.live && { label: 'Visit live', href: links.live, primary: true },
      links.repo && { label: 'Source on GitHub', href: links.repo }
    ].filter(Boolean);
    drawerCrumb.textContent = 'Work / ' + pad2(idx + 1) + ' — ' + p.title;
    var meta = [
      ['Role', p.role], ['Year', p.year],
      ['Stack', (p.tags || []).join(', ')], ['Build', buildLabel(p)]
    ].filter(function (m) { return m[1]; });
    drawerContent.innerHTML =
      '<p class="mono label">' + esc(p.category || '') + '</p>' +
      '<h2 class="display case__title" id="case-title">' + esc(p.title) + '</h2>' +
      '<p class="case__kicker">' + esc(p.kicker) + '</p>' +
      '<div class="case__media">' + mediaHTML(p, false, false) + '</div>' +
      '<dl class="case__meta">' + meta.map(function (m) { return '<div><dt class="mono label">' + esc(m[0]) + '</dt><dd>' + esc(m[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<div class="case__body">' + (p.body || []).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>' +
      galleryHTML(p) +
      ((p.tech || []).length ? '<p class="mono label case__section-label">Built with</p><ul class="case__tech">' + p.tech.map(function (t) { return '<li class="pill">' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
      (actions.length ? '<div class="case__actions">' + actions.map(function (a) {
        return '<a class="pill' + (a.primary ? ' pill--primary' : '') + '" href="' + esc(a.href) + '" target="_blank" rel="noopener" data-cursor="open">' + esc(a.label) + ' <span aria-hidden="true">↗</span></a>';
      }).join('') + '</div>' : '') +
      (PROJECTS.length > 1 ? '<nav class="case__nav" aria-label="Other projects">' +
        '<button type="button" class="case__nav-btn" data-go="' + esc(prev.slug) + '" data-cursor="open"><span class="mono label">Previous</span><span>' + esc(prev.title) + '</span></button>' +
        '<button type="button" class="case__nav-btn case__nav-btn--next" data-go="' + esc(next.slug) + '" data-cursor="open"><span class="mono label">Next</span><span>' + esc(next.title) + '</span></button>' +
        '</nav>' : '');
    drawerPanel.scrollTop = 0;
  }

  function openCase(slug, trigger) {
    var p = bySlug[slug];
    if (!p || !drawer) return;
    var wasOpen = drawerOpen;
    currentSlug = slug;
    renderCase(p);
    var hash = '#work/' + slug;
    if (location.hash !== hash) {
      try {
        if (wasOpen || !trigger) history.replaceState({ cs: slug }, '', hash);
        else { history.pushState({ cs: slug }, '', hash); openedViaPush = true; }
      } catch (e) {}
    }
    if (!wasOpen) {
      drawerOpen = true;
      openDialog(drawer, { restore: trigger || null, initialFocus: '#case-close', onClose: function () {
        drawerOpen = false; currentSlug = null;
        if (/^#work\//.test(location.hash)) {
          if (openedViaPush) { openedViaPush = false; try { history.back(); } catch (e) {} }
          else { try { history.replaceState(null, '', location.pathname + location.search + '#work'); } catch (e) {} }
        }
        openedViaPush = false;
      } });
    } else {
      setTimeout(function () { try { $('#case-close').focus({ preventScroll: true }); } catch (e) {} }, 30);
    }
  }
  if (drawer) {
    $('#case-close').addEventListener('click', function () { closeDialog(); });
    $('#case-backdrop').addEventListener('click', function () { closeDialog(); });
    drawerContent.addEventListener('click', function (e) {
      var b = e.target.closest('[data-go]'); if (b) openCase(b.getAttribute('data-go'));
    });
  }
  function routeFromHash() {
    var m = location.hash.match(/^#work\/([\w-]+)$/);
    if (m && bySlug[m[1]]) {
      if (currentSlug !== m[1]) { openedViaPush = false; openCase(m[1]); }
    } else if (drawerOpen) {
      openedViaPush = false; closeDialog();
    }
  }
  window.addEventListener('hashchange', routeFromHash);
  if (/^#work\//.test(location.hash)) {
    // Jump (not smooth-scroll) to the work list before the drawer locks scrolling, so closing lands on the list.
    var work = $('#work');
    if (work) {
      html.style.scrollBehavior = 'auto';
      work.scrollIntoView({ behavior: 'auto', block: 'start' });
      requestAnimationFrame(function () { html.style.scrollBehavior = ''; });
    }
    setTimeout(routeFromHash, 50);
  }

  /* ---------------- Reveal on scroll ---------------- */
  var revealIO = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); revealIO.unobserve(en.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' }) : null;
  $$('.reveal').forEach(function (el) { if (revealIO) revealIO.observe(el); else el.classList.add('is-visible'); });

  /* ---------------- Custom cursor ---------------- */
  var cursor = $('#cursor');
  var cursorLabel = $('#cursor-label');
  if (cursor && finePointer && !reduced && !window.matchMedia('(hover: none)').matches) {
    html.classList.add('has-cursor');
    // The dot replaces the system pointer, so it sits exactly on the pointer with no easing:
    // any trailing reads as lag.
    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      cursor.style.transform = 'translate3d(' + (e.clientX - 5) + 'px,' + (e.clientY - 5) + 'px,0)';
    }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      var t = e.target.closest('[data-cursor]');
      var mode = t ? t.getAttribute('data-cursor') : '';
      if (!t) { var ft = e.target.closest('input,textarea,select'); if (ft) mode = 'none'; }
      cursor.classList.toggle('is-hidden', mode === 'none');
      cursor.classList.toggle('is-big', mode === 'view' || mode === 'open');
      cursorLabel.textContent = mode === 'view' ? 'View' : mode === 'open' ? 'Open' : '';
    });
    document.addEventListener('mouseleave', function () { cursor.classList.add('is-hidden'); });
    document.addEventListener('mouseenter', function () { cursor.classList.remove('is-hidden'); });
    window.addEventListener('blur', function () { cursor.classList.add('is-hidden'); });
    window.addEventListener('focus', function () { cursor.classList.remove('is-hidden'); });
  }

  /* ---------------- Contact form ---------------- */
  var form = $('#contact-form');
  if (form) {
    var status = $('#form-status');
    var setErr = function (id, msg) {
      var input = $('#' + id); var err = $('#' + id + '-error');
      if (err) err.textContent = msg || '';
      if (input) { input.closest('.field').classList.toggle('is-invalid', !!msg); if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
    };
    ['f-name', 'f-email', 'f-message'].forEach(function (id) {
      var el = $('#' + id); if (el) el.addEventListener('input', function () { setErr(id, ''); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var name = $('#f-name'), email = $('#f-email'), msg = $('#f-message');
      if (!name.value.trim()) { setErr('f-name', 'Please add your name.'); ok = false; }
      if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { setErr('f-email', 'Please add a valid email.'); ok = false; }
      if (!msg.value.trim()) { setErr('f-message', 'Please write a message.'); ok = false; }
      if (form.elements._gotcha && form.elements._gotcha.value) ok = false;
      status.classList.remove('is-error'); status.textContent = '';
      if (!ok) { var firstBad = $('.field.is-invalid .field__input', form); if (firstBad) firstBad.focus(); return; }
      if (window.grecaptcha && typeof grecaptcha.getResponse === 'function') {
        var token = ''; try { token = grecaptcha.getResponse(); } catch (e2) {}
        if (!token) { status.classList.add('is-error'); status.textContent = 'Please complete the reCAPTCHA first.'; return; }
      }
      var btn = $('#form-submit'); btn.disabled = true; btn.textContent = 'Sending…';
      var data = new FormData(form);
      fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { return r.ok ? r.json().catch(function () { return {}; }) : r.json().then(function (j) { throw j; }, function () { throw {}; }); })
        .then(function () {
          form.classList.add('is-sent');
          status.textContent = 'Thanks — your message is on its way. I\'ll get back to you within a day or two.';
          form.reset();
        })
        .catch(function (err) {
          btn.disabled = false; btn.textContent = 'Send message';
          var m = (err && err.errors && err.errors.length) ? err.errors.map(function (x) { return x.message; }).join(' ') : 'Something went wrong. You can email me directly at jakecushway96@gmail.com.';
          status.classList.add('is-error'); status.textContent = m;
          if (window.grecaptcha && grecaptcha.reset) { try { grecaptcha.reset(); } catch (e3) {} }
        });
    });
  }

  /* ---------------- Misc ---------------- */
  // Keep the hero size stable on mobile address-bar changes (use measured height for labels only)
  window.addEventListener('pagehide', function () { closeDialog({ immediate: true, skipRestore: true }); });
})();
