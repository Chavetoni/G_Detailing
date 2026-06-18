/* ============================================================
   G DETAILING — interactions
   ============================================================ */
(function () {
  'use strict';

  /* ---- hero video: open on the full-car frame -------------- */
  // The reel opens mid-pan on the nose; the whole car only frames up cleanly
  // ~2s in. Hold PAUSED on that frame while the intro loader covers and then
  // slides away, and only begin playback once the hero is fully revealed — so
  // the first thing the viewer sees (and the motion that follows) starts on the
  // full car, never mid-pan. Loop back to that frame, not the awkward opening.
  (function heroVideo() {
    var v = document.querySelector('.hero-video');
    if (!v) return;
    var START = 2.0;
    v.loop = false;
    v.removeAttribute('autoplay');
    v.pause();

    // Park the paint-down on the full-car frame and keep it there until reveal,
    // so by the time the loader clears the frame is already seeked + decoded.
    function park() { try { if (Math.abs(v.currentTime - START) > 0.05) v.currentTime = START; } catch (e) {} }
    if (v.readyState >= 1) park();
    else v.addEventListener('loadedmetadata', park, { once: true });

    var started = false;
    function playSafe() {
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    }
    function start() {
      if (started) return;
      started = true;
      // Guarantee the FIRST played frame is the full car: seek to START, then
      // play. If metadata isn't in yet, wait for it so we never flash frame 0.
      if (v.readyState >= 1) { park(); playSafe(); }
      else v.addEventListener('loadedmetadata', function () { park(); playSafe(); }, { once: true });
    }
    v.addEventListener('ended', function () { park(); playSafe(); });

    // Start the moment the loader BEGINS sliding up (body.loaded). The panel
    // takes ~1s to clear, so it uncovers a car already in continuous motion —
    // no frozen frame, no jolt. The pre-seek above guarantees the very first
    // played frame is the full car.
    if (document.body.classList.contains('loaded')) {
      start();
    } else {
      var mo = new MutationObserver(function () {
        if (document.body.classList.contains('loaded')) { mo.disconnect(); start(); }
      });
      mo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
    // Hard fail-safe: never leave it frozen if the loader logic is bypassed.
    setTimeout(start, 8000);
  })();

  /* ---- data ---------------------------------------------- */
  var SERVICES = [
    ['01', 'Full Detailing', 'Complete interior and exterior detail — hand wash, decon, deep vacuum and conditioning, inside and out.'],
    ['02', 'Paint Correction', 'Swirls, scratches and oxidation machine-polished out to a true mirror finish.'],
    ['03', 'Ceramic & Wax', 'Multi-year ceramic coatings or a fresh wax — lasting gloss and defense against the Texas sun.'],
    ['04', 'Shampoo & Extraction', 'Hot-water extraction and steam to lift stains, grime and odor from carpets and upholstery.'],
    ['05', 'Engine & Undercarriage', 'Degreased, dressed and detailed — show-ready under the hood and underneath, too.'],
    ['06', 'Plastic Restoration', 'Faded trim, bumpers and plastics restored and protected to a deep, even finish.']
  ];

  // Real work. Each card carries a cover (image) OR videoCover (looping clip),
  // a reel (vertical 9:16 video for the story) and a gallery of real photos.
  // Grid rows engineered so heights align: span8 ratio8/5 and span4 ratio4/5
  // both resolve to the same height unit.
  var M = 'media/shots/';
  var WORK = [
    {
      span: 'span 8', ratio: '8/5', idx: '01', name: 'Porsche 911', svc: 'Ceramic + Correction',
      cover: M + 'porsche-cover.jpg',
      videoCover: 'media/porsche-reel.mp4',
      reel: 'media/porsche-reel.mp4',
      note: 'A gloss-black 911 Carrera — single-stage correction to lift the swirls, then a ceramic coat to lock in that wet, liquid-black reflection.',
      tags: ['Paint Correction', 'Ceramic Coating', 'Gloss Black'],
      photos: [M + 'porsche-g1.jpg', M + 'porsche-g2.jpg', M + 'porsche-g3.jpg', M + 'porsche-g4.jpg', M + 'porsche-g5.jpg']
    },
    {
      span: 'span 4', ratio: '4/5', idx: '02', name: 'BMW M440i', svc: 'Wash + Ceramic',
      cover: M + 'bmw-cover.jpg',
      videoCover: 'media/bmw-reel.mp4',
      reel: 'media/bmw-reel.mp4',
      note: 'Alpine-white M440i — full snow-foam bath and decon, then a ceramic coat over fresh paint. The red interior got a full steam and condition.',
      tags: ['Snow Foam', 'Ceramic Coating', 'Interior Detail'],
      photos: [M + 'bmw-g1.jpg', M + 'bmw-g2.jpg', M + 'bmw-g3.jpg', M + 'bmw-g4.jpg', M + 'bmw-foam.jpg']
    },
    {
      span: 'span 4', ratio: '4/5', idx: '03', name: 'Lamborghini', svc: 'Full Detail',
      videoCover: 'media/lambo-reel.mp4',
      reel: 'media/lambo-reel.mp4',
      note: 'A full exterior detail and gloss enhancement — shot as a walk-around reel so you can see the finish move under the light.',
      tags: ['Full Detail', 'Gloss Enhancement', 'Wheel Faces'],
      photos: []
    },
    {
      span: 'span 8', ratio: '8/5', idx: '04', name: 'Corvette Z06', svc: 'Foam + Ceramic',
      cover: M + 'corvette-cover-v2.jpg',
      videoCover: 'media/corvette-reel.mp4',
      reel: 'media/corvette-reel.mp4',
      note: 'Riptide-blue C8 Z06 — a thick snow-foam bath under the lights, then a ceramic coat that makes this color absolutely glow.',
      tags: ['Snow Foam', 'Ceramic Coating', 'Z06'],
      photos: [M + 'corvette-g1.jpg', M + 'corvette-g2.jpg', M + 'corvette-g3.jpg', M + 'corvette-g4.jpg', M + 'corvette-finish.jpg']
    },
    {
      span: 'span 12', ratio: '5/2', idx: '05', name: 'Corvette C7 Z06', svc: 'Foam Bath + Gloss',
      cover: M + 'corvette-y-foam.jpg',
      videoCover: 'media/corvette-y-reel.mp4',
      reel: 'media/corvette-y-reel.mp4',
      note: 'Racing-yellow C7 Z06 — buried in a thick snow-foam bath to lift the grime safely, then polished to a deep, liquid gloss. Engine bay dressed and detailed to match the show-finish up top.',
      tags: ['Snow Foam', 'Gloss Detail', 'Engine Bay'],
      photos: [M + 'corvette-y-g1.jpg', M + 'corvette-y-g2.jpg', M + 'corvette-y-g3.jpg', M + 'corvette-y-g4.jpg']
    }
  ];

  /* ---- build services (expanding accordion rows) --------- */
  var svcList = document.getElementById('svcList');
  if (svcList) {
    var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    SERVICES.forEach(function (s, i) {
      var row = document.createElement('div');
      row.className = 'svc-row';
      row.dataset.i = i;
      row.innerHTML =
        '<div class="svc-head" role="button" tabindex="0" aria-expanded="false">' +
          '<span class="svc-num">' + s[0] + '</span>' +
          '<span class="svc-name">' + s[1] + '</span>' +
          '<span class="svc-toggle" aria-hidden="true"></span>' +
        '</div>' +
        '<div class="svc-body"><div class="svc-body-inner">' +
          '<div class="svc-detail">' +
            '<p class="svc-desc">' + s[2] + '</p>' +
          '</div>' +
        '</div></div>';
      svcList.appendChild(row);
    });

    var svcRows = [].slice.call(svcList.querySelectorAll('.svc-row'));
    function openSvc(idx) {
      svcRows.forEach(function (row, i) {
        var on = i === idx;
        row.classList.toggle('is-active', on);
        var head = row.querySelector('.svc-head');
        if (head) head.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
    }
    svcList.addEventListener('click', function (e) {
      if (e.target.closest('.svc-cta')) return;            // let CTA open the quote modal
      var head = e.target.closest('.svc-head');
      if (!head) return;
      var row = head.closest('.svc-row');
      var i = +row.dataset.i;
      // toggle: clicking the open row closes it
      openSvc(row.classList.contains('is-active') ? -1 : i);
    });
    svcList.addEventListener('keydown', function (e) {
      var head = e.target.closest('.svc-head');
      if (!head) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        var row = head.closest('.svc-row');
        openSvc(row.classList.contains('is-active') ? -1 : +row.dataset.i);
      }
    });
  }

  /* ---- build work grid ----------------------------------- */
  var workGrid = document.getElementById('workGrid');
  if (workGrid) {
    WORK.forEach(function (w, i) {
      var card = document.createElement('div');
      card.className = 'work-card';
      card.dataset.proj = i;
      card.style.cssText = 'grid-column:' + w.span + ';aspect-ratio:' + w.ratio;
      // Cover stays a fully fillable image-slot (drop / click-to-browse).
      // Opening the story is a SEPARATE control (play disc + the meta bar)
      // so the two clicks never collide.
      var cover = w.videoCover
        ? '<video class="work-video" muted loop playsinline preload="metadata"' +
            (w.cover ? ' poster="' + w.cover + '"' : '') + '>' +
            '<source src="' + w.videoCover + '" type="video/mp4" /></video>'
        : '<image-slot id="work-' + w.idx + '" fit="cover" src="' + w.cover + '" placeholder="' + w.name + '"></image-slot>';
      card.innerHTML =
        cover +
        '<span class="work-idx">' + w.idx + ' / 0' + WORK.length + '</span>' +
        '<button class="work-media" type="button" aria-label="Open ' + w.name + ' story">' +
          '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></button>' +
        '<button class="work-meta" type="button" aria-label="Open ' + w.name + ' story">' +
          '<span class="wm-name">' + w.name + '</span>' +
          '<span class="wm-open">View story <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg></span></button>';
      var open = function (e) { e.stopPropagation(); openStory(i); };
      card.querySelector('.work-media').addEventListener('click', open);
      card.querySelector('.work-meta').addEventListener('click', open);
      // whole card opens the story — but don't hijack a click meant to fill
      // or reframe an unfilled / in-edit cover slot
      card.addEventListener('click', function (e) {
        if (e.target.closest('.work-media') || e.target.closest('.work-meta')) return;
        var slot = card.querySelector('image-slot');
        if (slot && (!slot.hasAttribute('data-filled') || slot.hasAttribute('data-reframe'))) return;
        openStory(i);
      });
      workGrid.appendChild(card);
    });

    /* cover videos: autoplay + loop muted/inline, play only while on-screen
       so five clips don't all decode at once and choke the page */
    var coverVids = workGrid.querySelectorAll('.work-video');
    coverVids.forEach(function (v) {
      v.muted = true; v.loop = true;
      ['muted', 'loop', 'playsinline', 'autoplay'].forEach(function (a) { v.setAttribute(a, ''); });
    });
    if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else { v.pause(); }
        });
      }, { threshold: 0.2 });
      coverVids.forEach(function (v) { vio.observe(v); });
    } else {
      coverVids.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
    }
  }

  /* ---- build instagram grid ------------------------------ */
  // Curated feed: drop after-photos into the cells; each tile links out
  // to the profile. Swap IG_HANDLE for the client's real handle.
  var IG_HANDLE = 'g.detailing__';
  var IG_URL = 'https://www.instagram.com/g.detailing__/';
  var igGrid = document.getElementById('igGrid');
  if (igGrid) {
    var IG_PHOTOS = [
      M + 'porsche-cover.jpg', M + 'corvette-cover-v2.jpg', M + 'bmw-cover.jpg',
      M + 'corvette-foam.jpg', M + 'porsche-g4.jpg', M + 'bmw-g4.jpg'
    ];
    var IG_GLYPH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2.5" y="2.5" width="19" height="19" rx="5.4"></rect><circle cx="12" cy="12" r="4.2"></circle><circle cx="17.6" cy="6.4" r="1.25" fill="currentColor" stroke="none"></circle></svg>';
    for (var g = 1; g <= 6; g++) {
      var cell = document.createElement('div');
      cell.className = 'ig-cell';
      cell.innerHTML =
        '<image-slot id="ig-' + g + '" fit="cover" src="' + IG_PHOTOS[g - 1] + '" placeholder="Instagram post ' + g + '"></image-slot>' +
        '<span class="ig-over" aria-hidden="true"></span>' +
        '<a class="ig-link" href="' + IG_URL + '" target="_blank" rel="noopener" ' +
          'aria-label="View @' + IG_HANDLE + ' on Instagram">' + IG_GLYPH + '</a>';
      igGrid.appendChild(cell);
    }
  }

  /* ---- build reviews (preview wall — each tied to a real car) ---- */
  // No fabricated quotes: the business has no reviews yet. Each card shows the
  // car + service we detailed with a placeholder where the owner's words will
  // go — so the layout reads true and gains credibility from the vehicle.
  var REVIEWS = [
    { car: 'Corvette Z06', svc: 'Ceramic Coating', loc: 'McAllen, TX', photo: M + 'corvette-cover-v2.jpg' },
    { car: 'BMW M440i',    svc: 'Full Detail',     loc: 'Edinburg, TX', photo: M + 'bmw-cover.jpg' },
    { car: 'Porsche 911',  svc: 'Paint Correction', loc: 'Harlingen, TX', photo: M + 'porsche-cover.jpg' },
    { car: 'Corvette C7 Z06', svc: 'Foam + Gloss',  loc: 'Weslaco, TX',  photo: M + 'corvette-y-foam.jpg' }
  ];
  var revGrid = document.getElementById('revGrid');
  if (revGrid) {
    REVIEWS.forEach(function (r, i) {
      var card = document.createElement('article');
      card.className = 'rev-card';
      card.innerHTML =
        '<div class="rev-photo">' +
          '<image-slot id="rev-' + (i + 1) + '" fit="cover" src="' + r.photo + '" placeholder="' + r.car + '"></image-slot>' +
          '<span class="rev-svc">' + r.svc + '</span>' +
        '</div>' +
        '<div class="rev-body">' +
          '<span class="rev-quote-mark" aria-hidden="true">&ldquo;</span>' +
          '<span class="rev-card-stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span>' +
          '<p class="rev-soon">Owner review coming soon</p>' +
          '<div class="rev-by">' +
            '<span class="rev-meta">' +
              '<span class="rev-name">' + r.car + '</span>' +
              '<span class="rev-sub">' + r.loc + '</span>' +
            '</span>' +
            '<span class="rev-pending">Soon</span>' +
          '</div>' +
        '</div>';
      revGrid.appendChild(card);
    });
  }

  /* ---- marquee: duplicate track for seamless loop -------- */
  var mq = document.getElementById('mq');
  if (mq) { mq.innerHTML += mq.innerHTML; }

  /* ---- header scrolled state ----------------------------- */
  var head = document.getElementById('head');
  function onScroll() {
    if (!head) return;
    head.classList.toggle('scrolled', window.scrollY > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---- mobile menu --------------------------------------- */
  (function mobileMenu() {
    var toggle = document.getElementById('navToggle');
    var menu = document.getElementById('mobileMenu');
    if (!toggle || !menu) return;
    function setOpen(open) {
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    toggle.addEventListener('click', function () {
      setOpen(!document.body.classList.contains('menu-open'));
    });
    // close when a menu link / CTA is tapped
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    // close on Escape and when resized back to desktop
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 720) setOpen(false);
    });
  })();

  /* ---- before / after — pinned scroll-scrub -------------- */
  // The car pins in the viewport (CSS position:sticky on .ba-pin). As the page
  // scrolls through the taller #baTrack, that travel maps to the wipe:
  // foam -> finish. The page only scrolls on once the sweep completes.
  var ba = document.getElementById('ba');
  var baTrack = document.getElementById('baTrack');
  var baFill = document.getElementById('baScrubFill');
  if (ba && baTrack) {
    var baRaf = null;
    function updateBA() {
      baRaf = null;
      var vh = window.innerHeight || document.documentElement.clientHeight;
      var dist = baTrack.offsetHeight - vh;            // scrollable travel while pinned
      var scrolled = -baTrack.getBoundingClientRect().top;
      var p = dist > 0 ? scrolled / dist : 0;
      p = Math.max(0, Math.min(1, p));
      ba.style.setProperty('--pos', (98 - p * 96) + '%'); // 98% foam -> 2% finish
      if (baFill) baFill.style.transform = 'scaleX(' + p + ')';
    }
    function onBAScroll() { if (baRaf == null) baRaf = requestAnimationFrame(updateBA); }
    ba.style.setProperty('--pos', '98%');
    updateBA();
    window.addEventListener('scroll', onBAScroll, { passive: true });
    window.addEventListener('resize', onBAScroll);
  }

  /* ---- before / after slider continued ------------------- */

  /* ---- project story lightbox ---------------------------- */
  var lb = document.getElementById('lb');
  var cur = -1;

  function buildPhotos(w) {
    return w.photos.map(function (src, n) {
      return '<image-slot id="proj-' + w.idx + '-p' + (n + 1) + '" fit="cover" src="' + src + '"' +
        ' placeholder="' + w.name + ' · ' + (n + 1) + '"></image-slot>';
    }).join('');
  }

  function renderStory(i) {
    var w = WORK[i];
    var prev = WORK[(i - 1 + WORK.length) % WORK.length];
    var next = WORK[(i + 1) % WORK.length];

    document.getElementById('lbCount').innerHTML = '<b>' + w.idx + '</b> / 0' + WORK.length;
    document.getElementById('lbSvc').textContent = w.svc;
    document.getElementById('lbName').innerHTML = w.name;
    document.getElementById('lbNote').textContent = w.note;
    document.getElementById('lbTags').innerHTML = w.tags.map(function (t) {
      return '<span>' + t + '</span>';
    }).join('');
    var hasPhotos = w.photos && w.photos.length;
    var photoGrid = document.getElementById('lbPhotos');
    photoGrid.innerHTML = hasPhotos ? buildPhotos(w) : '';
    photoGrid.style.display = hasPhotos ? '' : 'none';
    var photoLabel = lb.querySelector('.lb-photos-label');
    if (photoLabel) photoLabel.style.display = hasPhotos ? '' : 'none';
    document.getElementById('lbPrevName').textContent = prev.name;
    document.getElementById('lbNextName').textContent = next.name;

    // fresh video-slot each time so a session clip resets between projects
    var vWrap = document.getElementById('lbVideo');
    var old = vWrap.querySelector('video-slot');
    if (old && old.reset) old.reset();
    vWrap.innerHTML = '<video-slot id="proj-' + w.idx + '-reel" src="' + w.reel + '"' +
      (w.cover ? ' poster="' + w.cover + '"' : '') +
      ' placeholder="' + w.name + ' · vertical reel 9:16"></video-slot>';

    // reset the info column scroll to the top on each open/switch
    var info = lb.querySelector('.lb-info');
    if (info) info.scrollTop = 0;
  }

  function openStory(i) {
    cur = i;
    renderStory(i);
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-lock');
    document.getElementById('lbClose').focus();
  }

  function closeStory() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-lock');
    var v = lb.querySelector('video-slot');
    if (v && v.reset) v.reset();
    if (cur > -1) {
      var card = workGrid && workGrid.querySelector('[data-proj="' + cur + '"]');
      if (card) card.focus();
    }
    cur = -1;
  }

  function step(dir) {
    if (cur < 0) return;
    openStory((cur + dir + WORK.length) % WORK.length);
  }

  if (lb) {
    document.getElementById('lbClose').addEventListener('click', closeStory);
    document.getElementById('lbPrev').addEventListener('click', function () { step(-1); });
    document.getElementById('lbNext').addEventListener('click', function () { step(1); });
    lb.querySelectorAll('[data-lb-close]').forEach(function (el) {
      el.addEventListener('click', closeStory);
    });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      var iz = document.getElementById('izoom');
      if (iz && iz.classList.contains('open')) return; // photo viewer owns keys
      if (e.key === 'Escape') closeStory();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });

    /* ---- gallery photo viewer (click to enlarge) ----------- */
    var iz = document.getElementById('izoom');
    var izImg = document.getElementById('izImg');
    var izCount = document.getElementById('izCount');
    var izList = [];
    var izCur = 0;

    function izSrc(slot) {
      var img = slot && slot.shadowRoot && slot.shadowRoot.querySelector('.frame img');
      return img && img.getAttribute('src') ? img.src : null;
    }
    function izShow(n) {
      if (!izList.length) return;
      izCur = (n + izList.length) % izList.length;
      iz.classList.remove('shown');
      izImg.src = izList[izCur];
      izCount.textContent = (izCur + 1) + ' / ' + izList.length;
      requestAnimationFrame(function () { iz.classList.add('shown'); });
    }
    function izOpen(slot) {
      var grid = document.getElementById('lbPhotos');
      var slots = [].slice.call(grid.querySelectorAll('image-slot'));
      izList = []; var start = 0;
      slots.forEach(function (s) {
        var src = izSrc(s);
        if (!src) return;
        if (s === slot) start = izList.length;
        izList.push(src);
      });
      if (!izList.length) return;
      iz.classList.toggle('single', izList.length < 2);
      iz.classList.add('open');
      iz.setAttribute('aria-hidden', 'false');
      izShow(start);
    }
    function izClose() {
      iz.classList.remove('open', 'shown');
      iz.setAttribute('aria-hidden', 'true');
    }
    document.getElementById('lbPhotos').addEventListener('click', function (e) {
      var slot = e.target.closest && e.target.closest('image-slot');
      if (!slot) return;
      if (!slot.hasAttribute('data-filled') || slot.hasAttribute('data-reframe')) return;
      e.preventDefault();
      izOpen(slot);
    });
    document.getElementById('izClose').addEventListener('click', izClose);
    document.getElementById('izPrev').addEventListener('click', function () { izShow(izCur - 1); });
    document.getElementById('izNext').addEventListener('click', function () { izShow(izCur + 1); });
    iz.querySelectorAll('[data-iz-close]').forEach(function (el) {
      el.addEventListener('click', izClose);
    });
    document.addEventListener('keydown', function (e) {
      if (!iz.classList.contains('open')) return;
      e.stopPropagation();
      if (e.key === 'Escape') izClose();
      else if (e.key === 'ArrowLeft') izShow(izCur - 1);
      else if (e.key === 'ArrowRight') izShow(izCur + 1);
    });
  }

  /* ---- scroll reveals (tasteful fade-up as sections enter) --- */
  (function reveals() {
    if (!('IntersectionObserver' in window)) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    function reveal(sel, stagger) {
      document.querySelectorAll(sel).forEach(function (el, i) {
        el.classList.add('sr');
        if (stagger) el.style.transitionDelay = Math.min(i * 65, 360) + 'ms';
        io.observe(el);
      });
    }
    reveal('.section .sec-head', false);
    reveal('#about .wrap p', true);
    reveal('.svc-list', false);
    reveal('.pkg', true);
    reveal('.work-card', true);
    reveal('#reveal-sec .ba', false);
    reveal('.step', true);
    reveal('.rev-card', true);
    reveal('.guard-item', true);
    reveal('.area-cities', false);
    reveal('.area-map', false);
    reveal('.ig-cell', true);
    reveal('.book .wrap', false);
  })();

  /* ---- request-a-quote modal ----------------------------- */
  (function quoteModal() {
    var qm = document.getElementById('quoteModal');
    if (!qm) return;
    var form = document.getElementById('qmForm');
    var done = document.getElementById('qmDone');
    var svcSel = document.getElementById('qf-service');
    var lastFocus = null;

    function setService(name) {
      if (!name || !svcSel) return;
      var want = String(name).trim().toLowerCase();
      var opts = svcSel.options;
      for (var i = 0; i < opts.length; i++) {
        var v = (opts[i].value || opts[i].textContent).trim().toLowerCase();
        if (v === want) { svcSel.value = opts[i].value; return; }
      }
    }

    function openQuote(prefill) {
      lastFocus = document.activeElement;
      // reset to a fresh form each open
      form.hidden = false;
      done.hidden = true;
      form.reset();
      form.querySelectorAll('.show-invalid').forEach(function (el) { el.classList.remove('show-invalid'); });
      if (prefill) setService(prefill);
      qm.classList.add('open');
      qm.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lb-lock');
      var first = form.querySelector('#qf-name');
      setTimeout(function () { if (first) first.focus(); }, 60);
    }

    function closeQuote() {
      qm.classList.remove('open');
      qm.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lb-lock');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    qm.openQuote = openQuote;

    // triggers: the quote button, every package/plan CTA, and the "Book a detail"
    // buttons that previously only scrolled to the booking strip. Capture phase so
    // we preempt the smooth-anchor-scroll handler bound to the same anchors.
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-quote], .pkg-cta, a[href="#book"]');
      if (!t) return;
      e.preventDefault();
      e.stopPropagation();
      var prefill = t.getAttribute('data-quote');
      if (prefill == null || prefill === '') {
        var pkg = t.closest('.pkg');
        var tier = pkg && pkg.querySelector('.pkg-tier');
        if (tier) prefill = tier.textContent;
      }
      // close mobile menu if it was open
      document.body.classList.remove('menu-open');
      openQuote(prefill);
    }, true);

    document.getElementById('qmClose').addEventListener('click', closeQuote);
    qm.querySelectorAll('[data-qm-close]').forEach(function (el) {
      el.addEventListener('click', closeQuote);
    });
    document.getElementById('qmDoneClose').addEventListener('click', closeQuote);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && qm.classList.contains('open')) closeQuote();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (el) {
        if (!el.value.trim()) { el.classList.add('show-invalid'); if (ok) { el.focus(); ok = false; } }
        else el.classList.remove('show-invalid');
      });
      if (!ok) return;
      var name = (form.querySelector('#qf-name').value || '').trim();
      var phone = (form.querySelector('#qf-phone').value || '').trim();
      var nameEl = document.getElementById('qmDoneName');
      var phoneEl = document.getElementById('qmDonePhone');
      nameEl.textContent = name ? ', ' + name.split(' ')[0] : '';
      phoneEl.textContent = phone || 'your phone';
      form.hidden = true;
      done.hidden = false;
    });

    // clear the invalid flag as the user fixes a field
    form.addEventListener('input', function (e) {
      if (e.target.classList) e.target.classList.remove('show-invalid');
    });
  })();

  /* ---- smooth anchor scroll ------------------------------ */
  // Offset = the fixed header height; reads --header-h so it stays in sync
  // if the CSS variable is ever retuned (currently 76px).
  function headerOffset() {
    var v = getComputedStyle(document.documentElement).getPropertyValue('--header-h');
    var n = parseInt(v, 10);
    return isFinite(n) ? n : 76;
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var t = document.querySelector(id);
      if (t) { e.preventDefault(); window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - headerOffset(), behavior: 'smooth' }); }
    });
  });
})();
