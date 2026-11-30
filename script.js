/* ==========================================================
   Jaiswal Trading - shared script (all four pages)
   All the words live in js/i18n.js. This file only does the behaviour.

    1. Language switch               9. Video play / pause / enlarge buttons
    2. Mobile menu + header         10. Review cards: read in the other language
    3. Scroll reveal                11. Back to top
    4. Year in footer               12. Scroll progress line
    5. Furniture filter             13. Numbers that count up
    6. Scroll effects               14. Wavy ribbon (home page)
    7. Videos play when visible     15. Craft clips (hover to play, tap to enlarge)
    8. Lightbox (photos, videos)    16. Big name strip in the footer
   ========================================================== */

(function () {
  var html = document.documentElement;
  var body = document.body;
  var text = window.JT_TEXT || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Language ---------- */
  var STORAGE_KEY = 'jt-language';

  function readSavedLanguage() {
    // The address bar wins (?lang=hi), then the browser's memory, then English.
    var fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'hi' || fromUrl === 'en') return fromUrl;
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'hi' || saved === 'en') return saved;
    } catch (e) { /* storage blocked: fine, fall through */ }
    return 'en';
  }

  function translate(key, lang) {
    var entry = text[key];
    return entry ? entry[lang] : null;
  }

  // Keep the chosen language when moving between pages, even when the site
  // is opened straight from a folder (where some browsers don't share storage).
  function updateInternalLinks(lang) {
    document.querySelectorAll('a[href]').forEach(function (link) {
      var href = link.getAttribute('href');
      var match = href.match(/^([\w-]+\.html)(\?[^#]*)?(#.*)?$/);
      if (!match) return;
      var params = new URLSearchParams(match[2] || '');
      if (lang === 'hi') params.set('lang', 'hi'); else params.delete('lang');
      var query = params.toString();
      link.setAttribute('href', match[1] + (query ? '?' + query : '') + (match[3] || ''));
    });
  }

  function applyLanguage(lang) {
    html.lang = lang;
    body.classList.toggle('lang-hi', lang === 'hi');

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var value = translate(el.getAttribute('data-i18n'), lang);
      if (value !== null) el.innerHTML = value;
    });

    // attributes such as alt, aria-label and title
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      var pair = el.getAttribute('data-i18n-attr').split(':');
      var value = translate(pair[1], lang);
      if (value !== null) el.setAttribute(pair[0], value);
    });

    var title = translate(html.getAttribute('data-title'), lang);
    if (title) document.title = title;
    var desc = translate(html.getAttribute('data-desc'), lang);
    var metaDesc = document.querySelector('meta[name="description"]');
    if (desc && metaDesc) metaDesc.setAttribute('content', desc);

    document.querySelectorAll('.lang-opt').forEach(function (btn) {
      var active = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    updateMenuLabel();
    updateInternalLinks(lang);
    resetReviewCards(lang);
    buildRibbon();
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }

    // keep the address bar in step so a reload or a shared link stays in the same language
    try {
      var url = new URL(window.location.href);
      if (lang === 'hi') url.searchParams.set('lang', 'hi'); else url.searchParams.delete('lang');
      history.replaceState(null, '', url.toString());
    } catch (e) { /* file:// in some browsers: ignore */ }
  }

  document.querySelectorAll('.lang-opt').forEach(function (btn) {
    btn.addEventListener('click', function () { applyLanguage(btn.getAttribute('data-lang')); });
  });

  /* ---------- 2. Mobile menu + header ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('mainNav');
  var header = document.getElementById('siteHeader');

  function updateMenuLabel() {
    if (!menuBtn) return;
    var open = menuBtn.getAttribute('aria-expanded') === 'true';
    var label = translate(open ? 'menu.close' : 'menu.open', html.lang);
    if (label) menuBtn.setAttribute('aria-label', label);
    // the language attribute loop above would reset it, so remember the open state in the key
    menuBtn.setAttribute('data-i18n-attr', 'aria-label:' + (open ? 'menu.close' : 'menu.open'));
  }

  function setMenu(open) {
    if (!menuBtn || !nav) return;
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    updateMenuLabel();
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) {
      if (!header.contains(e.target)) setMenu(false);
    });
  }

  /* ---------- 3. Scroll reveal ---------- */
  var revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 4. Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 5. Furniture filter ---------- */
  var chips = document.querySelectorAll('.chip[data-filter]');
  var cards = document.querySelectorAll('.product-card');
  var validFilters = Array.prototype.map.call(chips, function (c) { return c.getAttribute('data-filter'); });

  function setFilter(name, updateUrl) {
    chips.forEach(function (chip) {
      var on = chip.getAttribute('data-filter') === name;
      chip.classList.toggle('is-active', on);
      chip.setAttribute('aria-pressed', String(on));
    });
    var shown = 0;
    cards.forEach(function (card) {
      var show = name === 'all' || card.getAttribute('data-category') === name;
      card.hidden = !show;
      card.classList.remove('is-entering');
      if (show) {
        card.style.setProperty('--n', shown++); // each card starts a little after the one before
        card.classList.add('is-visible');
        void card.offsetWidth; // restart the little fade-in
        card.classList.add('is-entering');
      }
    });
    if (updateUrl) {
      try {
        var url = new URL(window.location.href);
        if (name === 'all') url.searchParams.delete('category'); else url.searchParams.set('category', name);
        history.replaceState(null, '', url.toString());
      } catch (e) { /* ignore */ }
    }
  }

  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () { setFilter(chip.getAttribute('data-filter'), true); });
    });
    var wanted = new URLSearchParams(window.location.search).get('category');
    if (wanted && validFilters.indexOf(wanted) > -1 && wanted !== 'all') {
      setFilter(wanted, false);
      setTimeout(function () {
        var target = document.getElementById('catalog');
        if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }, 250);
    }
  }

  // Hovering a card with two photos previews the second one (that is CSS only).
  // Clicking or tapping any product photo opens the lightbox, see section 8.

  /* ---------- 6. Scroll effects: header, parallax, curtain ---------- */
  var parallaxItems = document.querySelectorAll('[data-parallax]');
  var curtain = document.querySelector('[data-curtain]');
  var ticking = false;
  var toTop = null; // the back-to-top button, created in section 11

  function easeInOut(t) { return t * t * (3 - 2 * t); }

  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
    if (toTop) toTop.classList.toggle('is-shown', window.scrollY > window.innerHeight * 1.2);
  }

  function updateParallax() {
    if (reduceMotion) return;
    var viewH = window.innerHeight;
    parallaxItems.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > viewH + 100) return; // off screen
      var factor = parseFloat(el.getAttribute('data-parallax'));
      var fromCentre = rect.top + rect.height / 2 - viewH / 2;
      el.style.transform = 'translate3d(0,' + (fromCentre * factor).toFixed(1) + 'px,0)';
    });
  }

  function updateCurtain() {
    if (!curtain || reduceMotion) return;
    var rect = curtain.getBoundingClientRect();
    var distance = rect.height - window.innerHeight;
    if (distance <= 0) return;
    var progress = Math.min(Math.max(-rect.top / distance, 0), 1);
    var open = easeInOut(Math.min(progress / 0.5, 1)); // fully open at half way, then the stage holds
    curtain.style.setProperty('--open', open.toFixed(3));
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      updateHeader();
      updateParallax();
      updateCurtain();
      updateProgress();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- 7. Videos play only while they are on screen ---------- */
  var videos = document.querySelectorAll('.lazy-video');
  var saveData = navigator.connection && navigator.connection.saveData;
  if (videos.length && 'IntersectionObserver' in window && !reduceMotion && !saveData) {
    var videoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var video = entry.target;
        if (entry.isIntersecting) {
          if (video.getAttribute('data-user-paused')) return; // they paused it, leave it
          var playing = video.play();
          if (playing && playing.catch) playing.catch(function () { /* autoplay refused: poster stays */ });
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.35 });
    videos.forEach(function (v) { videoObserver.observe(v); });
  }


  /* ---------- 8. Lightbox ---------- */
  // One lightbox for the whole site. It shows a list of "items" (photos or a video)
  // and the arrows + counter only appear when there is more than one.
  var ICONS = {
    play:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    pause:  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
    expand: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    close:  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    prev:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    next:   '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    up:     '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  // Makes a button whose aria-label follows the language (same trick as the menu button).
  function makeButton(className, iconName, labelKey) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;
    btn.innerHTML = ICONS[iconName];
    setButtonLabel(btn, labelKey);
    return btn;
  }

  function setButtonLabel(btn, labelKey) {
    btn.setAttribute('data-i18n-attr', 'aria-label:' + labelKey);
    var label = translate(labelKey, html.lang);
    if (label) btn.setAttribute('aria-label', label);
  }

  var lightbox = null;
  var lbStage, lbCounter, lbPrev, lbNext, lbClose;
  var lbItems = [];
  var lbIndex = 0;
  var lbOpener = null;

  function buildLightbox() {
    lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-hidden', 'true');

    lbStage = document.createElement('div');
    lbStage.className = 'lb-stage';
    lbCounter = document.createElement('span');
    lbCounter.className = 'lb-counter';
    lbPrev = makeButton('lb-btn lb-prev', 'prev', 'ui.prev');
    lbNext = makeButton('lb-btn lb-next', 'next', 'ui.next');
    lbClose = makeButton('lb-btn lb-close', 'close', 'ui.close');

    lightbox.appendChild(lbStage);
    lightbox.appendChild(lbCounter);
    lightbox.appendChild(lbPrev);
    lightbox.appendChild(lbNext);
    lightbox.appendChild(lbClose);
    body.appendChild(lightbox);

    lbPrev.addEventListener('click', function () { stepLightbox(-1); });
    lbNext.addEventListener('click', function () { stepLightbox(1); });
    lbClose.addEventListener('click', closeLightbox);
    // clicking the dark area around the picture closes it too
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox || e.target === lbStage) closeLightbox();
    });

    // swipe on phones
    var startX = null;
    lightbox.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
    });

    document.addEventListener('keydown', function (e) {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
      else if (e.key === 'Tab') keepFocusInside(e);
    });
  }

  function keepFocusInside(e) {
    var buttons = [lbClose, lbPrev, lbNext].filter(function (b) { return !b.hidden; });
    var first = buttons[0];
    var last = buttons[buttons.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function renderLightbox() {
    var item = lbItems[lbIndex];
    var old = lbStage.querySelector('video');
    if (old) old.pause();
    lbStage.innerHTML = '';

    var el;
    if (item.type === 'video') {
      el = document.createElement('video');
      el.controls = true;
      el.muted = true;          // never starts with sound; the visitor can unmute
      el.autoplay = true;
      el.loop = true;
      el.setAttribute('playsinline', '');
      el.poster = item.poster || '';
      el.src = item.src;
      el.setAttribute('aria-label', item.label || '');
    } else {
      el = document.createElement('img');
      el.src = item.src;
      el.alt = item.alt || '';
    }
    el.className = 'lb-media';
    lbStage.appendChild(el);

    var many = lbItems.length > 1;
    lbPrev.hidden = lbNext.hidden = lbCounter.hidden = !many;
    if (many) {
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      lbCounter.textContent = pad(lbIndex + 1) + ' / ' + pad(lbItems.length);
    }
  }

  function stepLightbox(direction) {
    if (lbItems.length < 2) return;
    lbIndex = (lbIndex + direction + lbItems.length) % lbItems.length;
    renderLightbox();
  }

  function openLightbox(items, startAt, opener) {
    if (!lightbox) buildLightbox();
    lbItems = items;
    lbIndex = startAt || 0;
    lbOpener = opener || null;
    renderLightbox();
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    body.classList.add('lb-open');
    lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    body.classList.remove('lb-open');
    var playing = lbStage.querySelector('video');
    if (playing) playing.pause();
    setTimeout(function () { lbStage.innerHTML = ''; }, 300); // after the fade-out
    if (lbOpener) lbOpener.focus();
  }

  // Product photos on the furniture page
  document.querySelectorAll('.product-media').forEach(function (box) {
    box.setAttribute('role', 'button');
    box.setAttribute('tabindex', '0');
    box.setAttribute('data-i18n-attr', 'aria-label:ui.zoom');
    var imgs = Array.prototype.slice.call(box.querySelectorAll('img'));
    if (imgs.length > 1) {
      var count = document.createElement('span');
      count.className = 'media-count';
      count.setAttribute('aria-hidden', 'true');
      count.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>' + imgs.length;
      box.appendChild(count);
    }

    function open(startImage) {
      var items = imgs.map(function (img) { return { type: 'image', src: img.currentSrc || img.src, alt: img.alt }; });
      openLightbox(items, Math.max(imgs.indexOf(startImage), 0), box);
    }
    box.addEventListener('click', function (e) {
      // the side-by-side card opens on the photo you tapped; the others always start at the first
      var tapped = box.classList.contains('is-split') ? e.target.closest('img') : imgs[0];
      open(tapped);
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(imgs[0]); }
    });
  });

  /* ---------- 9. Video buttons ---------- */
  // Small play/pause and "watch larger" buttons on every clip, so nobody is forced to watch.
  videos.forEach(function (video) {
    var holder = video.parentElement;
    var bar = document.createElement('div');
    bar.className = 'video-ctrl';
    var toggle = makeButton('vc-btn', 'pause', 'ui.pause');
    var big = makeButton('vc-btn', 'expand', 'ui.expand');
    bar.appendChild(toggle);
    bar.appendChild(big);
    holder.appendChild(bar);

    function showState() {
      var playing = !video.paused;
      toggle.innerHTML = playing ? ICONS.pause : ICONS.play;
      setButtonLabel(toggle, playing ? 'ui.pause' : 'ui.play');
    }
    video.addEventListener('play', showState);
    video.addEventListener('pause', showState);

    toggle.addEventListener('click', function () {
      if (video.paused) {
        video.removeAttribute('data-user-paused');
        video.play();
      } else {
        video.setAttribute('data-user-paused', 'yes');
        video.pause();
      }
    });

    big.addEventListener('click', function () {
      var source = video.querySelector('source');
      video.pause();
      openLightbox([{ type: 'video', src: source ? source.src : video.src, poster: video.poster,
                      label: video.getAttribute('aria-label') }], 0, big);
    });

    showState(); // starts as "play" when the clip is not auto-playing (reduced motion, data saver)
  });

  /* ---------- 10. Review cards: read in the other language ---------- */
  var reviewCards = document.querySelectorAll('.review-card');

  function flipLabel(card) {
    var shown = card.getAttribute('data-shown');
    return translate('ui.flip', shown === 'hi' ? 'en' : 'hi'); // the label is written in the language you'd switch to
  }

  function showReviewIn(card, lang) {
    card.setAttribute('data-shown', lang);
    card.querySelectorAll('[data-i18n]').forEach(function (el) {
      var value = translate(el.getAttribute('data-i18n'), lang);
      if (value !== null) el.innerHTML = value;
    });
    var btn = card.querySelector('.review-flip');
    if (btn) {
      btn.textContent = flipLabel(card);
      btn.setAttribute('lang', lang === 'hi' ? 'en' : 'hi');
    }
  }

  function resetReviewCards(lang) {
    reviewCards.forEach(function (card) {
      if (card.querySelector('.review-flip')) showReviewIn(card, lang);
      else card.setAttribute('data-shown', lang);
    });
  }

  reviewCards.forEach(function (card) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'review-flip';
    card.appendChild(btn);
    btn.addEventListener('click', function () {
      showReviewIn(card, card.getAttribute('data-shown') === 'hi' ? 'en' : 'hi');
    });
  });

  /* ---------- 11. Back to top ---------- */
  toTop = makeButton('to-top', 'up', 'ui.top');
  body.appendChild(toTop);
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });


  /* ---------- 12. Scroll progress line ---------- */
  // A thin line at the very top that fills as you read down the page.
  var progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  body.appendChild(progressBar);

  function updateProgress() {
    var scrollable = document.documentElement.scrollHeight - window.innerHeight;
    var done = scrollable > 0 ? window.scrollY / scrollable : 0;
    progressBar.style.transform = 'scaleX(' + Math.min(done, 1).toFixed(3) + ')';
  }

  /* ---------- 13. Numbers that count up ---------- */
  // Any element with data-count (like the "20 km" and "30+" stamps) counts up
  // from zero the first time it is seen. The words around the number stay as they are.
  function countUp(el) {
    var finalText = el.textContent;
    var parts = finalText.match(/^(\D*)(\d+)(.*)$/);
    if (!parts) return;
    var target = parseInt(parts[2], 10);
    var startedAt = null;

    function step(now) {
      if (startedAt === null) startedAt = now;
      var t = Math.min((now - startedAt) / 1300, 1);
      var eased = 1 - Math.pow(1 - t, 3); // quick at first, then settles
      el.textContent = t < 1 ? parts[1] + Math.round(target * eased) + parts[3] : finalText;
      if (t < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  var countItems = document.querySelectorAll('[data-count]');
  if (countItems.length && 'IntersectionObserver' in window && !reduceMotion) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    countItems.forEach(function (el) { countObserver.observe(el); });
  }

  /* ---------- 14. Wavy ribbon (home page) ---------- */
  // The category names are written along a wave and slowly slide sideways.
  // The words are repeated three times; after one copy has slid past we jump
  // back by exactly one copy, which looks identical, so it never visibly restarts.
  var ribbon = document.querySelector('[data-ribbon]');
  var ribbonText = ribbon ? ribbon.querySelector('textPath') : null;
  var ribbonUnit = 0;      // width of one copy of the words
  var ribbonShift = 0;     // how far we have slid so far (negative)
  var ribbonRunning = false;
  var ribbonLast = 0;

  function buildRibbon() {
    if (!ribbonText) return;
    var words = translate('ribbon.text', html.lang) || '';
    ribbonText.textContent = words;
    var oneCopy = ribbonText.getComputedTextLength();
    if (!oneCopy) return; // fonts are not ready yet; we try again when they are
    var copies = Math.max(1, Math.ceil(900 / oneCopy)); // a unit must be wider than the screen
    ribbonUnit = oneCopy * copies;
    ribbonText.textContent = words.repeat(copies * 3);
    ribbonShift = 0;
    ribbonText.setAttribute('startOffset', '0');
  }

  function slideRibbon(now) {
    if (!ribbonRunning) return;
    var seconds = ribbonLast ? (now - ribbonLast) / 1000 : 0;
    ribbonLast = now;
    ribbonShift -= 26 * seconds; // slow and calm
    if (ribbonUnit && -ribbonShift >= ribbonUnit) ribbonShift += ribbonUnit;
    ribbonText.setAttribute('startOffset', ribbonShift.toFixed(1));
    window.requestAnimationFrame(slideRibbon);
  }

  if (ribbon && 'IntersectionObserver' in window && !reduceMotion) {
    // only slide while the ribbon is actually on screen
    new IntersectionObserver(function (entries) {
      ribbonRunning = entries[0].isIntersecting;
      ribbonLast = 0;
      if (ribbonRunning) window.requestAnimationFrame(slideRibbon);
    }).observe(ribbon);
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildRibbon);

  /* ---------- 15. Craft clips (hover to play, tap to enlarge) ---------- */
  var canHover = window.matchMedia('(hover: hover)').matches;
  var reelCards = document.querySelectorAll('[data-reel]');

  function playClip(clip) {
    if (reduceMotion || saveData) return; // the poster picture stays
    var started = clip.play();
    if (started && started.catch) started.catch(function () { /* the browser said no: poster stays */ });
  }

  reelCards.forEach(function (card) {
    var clip = card.querySelector('video');

    if (canHover) {
      // mouse: the clip wakes up when you point at it
      card.addEventListener('mouseenter', function () { playClip(clip); });
      card.addEventListener('mouseleave', function () { clip.pause(); });
      card.addEventListener('focus', function () { playClip(clip); });
      card.addEventListener('blur', function () { clip.pause(); });
    }

    card.addEventListener('click', function () {
      clip.pause();
      var source = clip.querySelector('source');
      var title = card.querySelector('strong');
      openLightbox([{ type: 'video', src: source.src, poster: clip.poster,
                      label: title ? title.textContent : '' }], 0, card);
    });
  });

  if (!canHover && reelCards.length && 'IntersectionObserver' in window) {
    // phone: no hover, so a clip plays while it is mostly on screen
    var reelObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var clip = entry.target.querySelector('video');
        if (entry.isIntersecting) playClip(clip); else clip.pause();
      });
    }, { threshold: 0.65 });
    reelCards.forEach(function (card) { reelObserver.observe(card); });
  }

  /* ---------- 16. Big name strip in the footer ---------- */
  // The page holds one copy of the name; we repeat it so the strip can slide endlessly.
  var nameTrack = document.querySelector('.name-marquee-track');
  if (nameTrack && nameTrack.firstElementChild) {
    for (var i = 0; i < 7; i++) nameTrack.appendChild(nameTrack.firstElementChild.cloneNode(true));
  }

  /* ---------- go ---------- */
  applyLanguage(readSavedLanguage());
  updateHeader();
  updateParallax();
  updateCurtain();
  updateProgress();
})();
