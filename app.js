/* 영덕대게.kr — 2.5D parallax stage
   Scene 1: 새벽 동해 (multi-plane hero)
   Scene 2: 김 피어오르는 대게 (3D tilt gallery + steam)
   Scene 3: 밤의 하저리 (bg parallax + bokeh)
   QA hooks: ?p=0..1 (freeze hero), ?screenshot=1, ?reducedMotion=1
*/
(function () {
  'use strict';

  var doc = document.documentElement;
  var qs = new URLSearchParams(location.search);
  var qaP = qs.has('p') ? clamp(parseFloat(qs.get('p')) || 0, 0, 1) : null;
  var QUIET = qs.get('screenshot') === '1' || qs.get('qa') === '1';
  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqCoarse = window.matchMedia('(pointer: coarse)');
  var reduce = qs.get('reducedMotion') === '1' || mqReduce.matches;
  var finePointer = !mqCoarse.matches;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smoothstep(t, a, b) {
    var x = clamp((t - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  }

  if (QUIET) document.body.classList.add('qa');
  if (reduce) document.body.classList.add('reduced');

  /* ------------------------------------------------------------------
     header
  ------------------------------------------------------------------ */
  var header = document.querySelector('.site-header');
  var totop = document.querySelector('.totop');
  // 모바일 하단 고정 CTA — 히어로에는 같은 전화·예약 버튼이 크게 있어 겹침만 생기므로
  // 히어로를 지난 뒤에만 띄운다.
  var mcta = document.querySelector('.mcta');
  function updateHeader(y) {
    if (header) {
      header.classList.toggle('is-visible', y > 40);
      header.classList.toggle('is-solid', y > Math.min(360, window.innerHeight * 0.5));
    }
    if (totop) totop.classList.toggle('is-on', y > window.innerHeight * 0.9);
    if (mcta) mcta.classList.toggle('is-on', y > window.innerHeight * 1.1);
  }

  /* 목차 dialog */
  var toc = document.getElementById('toc');
  var tocOpen = document.querySelector('[data-open-toc]');
  if (toc && tocOpen) {
    tocOpen.addEventListener('click', function () {
      if (typeof toc.showModal === 'function') toc.showModal();
      else toc.setAttribute('open', '');
      tocOpen.setAttribute('aria-expanded', 'true');
    });
    var closeBtn = toc.querySelector('[data-close-toc]');
    if (closeBtn) closeBtn.addEventListener('click', function () { toc.close(); });
    toc.addEventListener('close', function () { tocOpen.setAttribute('aria-expanded', 'false'); });
    toc.addEventListener('click', function (e) {
      if (e.target === toc) toc.close();
      else if (e.target.closest('a')) toc.close();
    });
  }

  /* ------------------------------------------------------------------
     코스 카드 → 상세 일정 dialog
  ------------------------------------------------------------------ */
  (function courseDialog() {
    var modal = document.getElementById('course-modal');
    if (!modal || typeof modal.showModal !== 'function') return;
    var cards = Array.prototype.slice.call(document.querySelectorAll('.course'));
    var head = modal.querySelector('[data-cm-head]');
    var body = modal.querySelector('[data-cm-body]');
    var closeBtn = modal.querySelector('[data-cm-close]');
    var lastTrigger = null;

    function fill(card) {
      var h = card.querySelector('.course-head');
      var b = card.querySelector('.course-body');
      var m = (card.className || '').match(/\bc[1-4]\b/);
      head.className = 'cm-head ' + (m ? m[0] : '');
      head.innerHTML = '';
      if (h) head.appendChild(h.cloneNode(true));
      body.innerHTML = '';
      if (b) body.appendChild(b.cloneNode(true));
      var title = card.querySelector('h3');
      modal.setAttribute('aria-label', title ? title.textContent.trim() : '코스 상세 일정');
    }

    function open(card, trigger) {
      lastTrigger = trigger || null;
      fill(card);
      modal.showModal();
      body.scrollTop = 0;
    }

    function close() {
      if (modal.open) modal.close();
    }

    function restore() {
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
      lastTrigger = null;
    }

    cards.forEach(function (card) {
      card.addEventListener('click', function (e) {
        if (e.target.closest('a')) return; /* 카드 안의 링크는 그대로 동작 */
        open(card, card.querySelector('[data-open-course]'));
      });
    });

    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    modal.addEventListener('close', restore);
    document.addEventListener('iodeage:lang', function () { if (modal.open) modal.close(); });
  })();

  /* ------------------------------------------------------------------
     Scene 1 — hero layers
  ------------------------------------------------------------------ */
  var cine = document.querySelector('.cine');
  var layers = cine ? Array.prototype.slice.call(cine.querySelectorAll('[data-speed]')) : [];
  var heroCopy = cine ? cine.querySelector('.hero-copy') : null;
  var heroFacts = cine ? cine.querySelector('.hero-facts') : null;
  var pointer = { x: 0, y: 0 };
  var pointerTarget = { x: 0, y: 0 };
  var pointerActive = false;

  if (cine && finePointer && !reduce) {
    cine.addEventListener('pointermove', function (e) {
      var r = cine.getBoundingClientRect();
      pointerTarget.x = clamp(((e.clientX - r.left) / r.width - 0.5) * 2, -1, 1);
      pointerTarget.y = clamp(((e.clientY - r.top) / Math.max(r.height, 1) - 0.5) * 2, -1, 1);
      pointerActive = true;
      schedule();
    }, { passive: true });
    cine.addEventListener('pointerleave', function () {
      pointerTarget.x = 0; pointerTarget.y = 0;
      schedule();
    }, { passive: true });
  }

  function heroProgress() {
    if (!cine) return 0;
    if (qaP !== null) return qaP;
    var span = cine.offsetHeight - window.innerHeight;
    if (span <= 0) return 0;
    var top = cine.getBoundingClientRect().top;
    return clamp(-top / span, 0, 1);
  }

  function renderHero() {
    if (!cine) return;
    var p = heroProgress();
    var vh = window.innerHeight;

    for (var i = 0; i < layers.length; i++) {
      var el = layers[i];
      var s = parseFloat(el.dataset.speed) || 0;
      var ty = -p * s * vh * 0.42;
      var tx = pointerActive ? pointer.x * s * 22 : 0;
      var tyP = pointerActive ? pointer.y * s * 12 : 0;

      if (el === heroCopy) {
        var fade = 1 - smoothstep(p, 0.34, 0.72);
        el.style.opacity = reduce ? 1 : fade.toFixed(3);
        el.style.visibility = fade < 0.02 ? 'hidden' : '';
        el.style.pointerEvents = fade < 0.55 ? 'none' : '';
        ty -= p * vh * 0.09;
      }
      el.style.transform = 'translate3d(' + tx.toFixed(2) + 'px,' + (ty + tyP).toFixed(2) + 'px,0)';
    }

    if (heroFacts) {
      var f = 1 - smoothstep(p, 0.55, 0.9);
      heroFacts.style.opacity = reduce ? 1 : f.toFixed(3);
    }
  }

  /* ------------------------------------------------------------------
     Scene 2 / 3 — background parallax
  ------------------------------------------------------------------ */
  var bgLayers = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  function renderBgs() {
    for (var i = 0; i < bgLayers.length; i++) {
      var el = bgLayers[i];
      var host = el.parentElement;
      var r = host.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) continue;
      var speed = parseFloat(el.dataset.parallax) || 0.2;
      var t = (r.top + r.height / 2 - window.innerHeight / 2) / (window.innerHeight + r.height);
      el.style.transform = 'translate3d(0,' + (t * speed * 240).toFixed(2) + 'px,0)';
    }
  }

  /* ------------------------------------------------------------------
     Scene 2 — card depth on scroll + pointer tilt
  ------------------------------------------------------------------ */
  var field = document.querySelector('.tilt-field');
  var cards = field ? Array.prototype.slice.call(field.querySelectorAll('.tilt-card')) : [];
  function renderCards() {
    if (!field) return;
    var r = field.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    var t = clamp((window.innerHeight - r.top) / (window.innerHeight + r.height), 0, 1);
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var dir = (i % 2 === 0) ? 1 : -1;
      c.style.setProperty('--shift', ((t - 0.5) * 46 * dir).toFixed(1) + 'px');
    }
  }

  if (field && finePointer && !reduce) {
    var raf = 0;
    field.addEventListener('pointermove', function (e) {
      var r = field.getBoundingClientRect();
      var nx = clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
      var ny = clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        field.style.setProperty('--ry', (nx * 9).toFixed(2) + 'deg');
        field.style.setProperty('--rx', (-ny * 7).toFixed(2) + 'deg');
      });
    }, { passive: true });
    field.addEventListener('pointerleave', function () {
      field.style.setProperty('--ry', '0deg');
      field.style.setProperty('--rx', '0deg');
    }, { passive: true });
  }

  /* ------------------------------------------------------------------
     Scene 2 — steam
  ------------------------------------------------------------------ */
  (function steam() {
    var canvas = document.getElementById('steam');
    if (!canvas || reduce) return;
    if (!canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var host = canvas.parentElement;
    var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var parts = [];
    var visible = false;
    var running = false;
    var last = 0;

    function resize() {
      var r = host.getBoundingClientRect();
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(initial) {
      return {
        x: w * (0.12 + Math.random() * 0.76),
        y: initial ? h * Math.random() : h * (0.72 + Math.random() * 0.2),
        r: 26 + Math.random() * 70,
        vy: -(6 + Math.random() * 14),
        vx: (Math.random() - 0.5) * 12,
        a: 0.05 + Math.random() * 0.09,
        t: Math.random() * 100,
        life: 0,
        max: 6 + Math.random() * 7
      };
    }

    function build() {
      parts.length = 0;
      var n = w < 700 ? 16 : 26;
      for (var i = 0; i < n; i++) parts.push(spawn(true));
    }

    function draw(dt) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.life += dt;
        p.t += dt;
        p.x += (p.vx + Math.sin(p.t * 0.9) * 10) * dt;
        p.y += p.vy * dt;
        if (p.life > p.max) { parts[i] = spawn(false); continue; }
        if (p.y < -p.r) { parts[i] = spawn(false); continue; }
        var fade = Math.sin((p.life / p.max) * Math.PI);
        var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, 'rgba(255,244,230,' + (p.a * fade).toFixed(3) + ')');
        g.addColorStop(0.55, 'rgba(232,238,240,' + (p.a * fade * 0.45).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(220,235,240,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop(now) {
      if (!visible) { running = false; return; }
      var dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      draw(dt);
      requestAnimationFrame(loop);
    }

    function start() {
      if (running) return;
      running = true;
      last = 0;
      requestAnimationFrame(loop);
    }

    resize();
    build();
    draw(0.016);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) start();
      }, { rootMargin: '120px' }).observe(host);
    } else {
      visible = true; start();
    }

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { resize(); build(); if (!running && visible) start(); }, 180);
    }, { passive: true });
  })();

  /* ------------------------------------------------------------------
     reveal
  ------------------------------------------------------------------ */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (QUIET || reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------
     loop
  ------------------------------------------------------------------ */
  var scheduled = false;
  function render() {
    scheduled = false;
    pointer.x += (pointerTarget.x - pointer.x) * 0.12;
    pointer.y += (pointerTarget.y - pointer.y) * 0.12;
    renderHero();
    renderBgs();
    renderCards();
    if (pointerActive && (Math.abs(pointer.x - pointerTarget.x) > 0.002 || Math.abs(pointer.y - pointerTarget.y) > 0.002)) {
      schedule();
    }
  }
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(render);
  }

  function onScroll() {
    updateHeader(window.scrollY || doc.scrollTop || 0);
    schedule();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { schedule(); }, { passive: true });
  window.addEventListener('orientationchange', function () { setTimeout(schedule, 120); });

  var rt2;
  window.addEventListener('resize', function () {
    clearTimeout(rt2);
    rt2 = setTimeout(function () {
      document.body.classList.toggle('is-mobile', window.innerWidth < 760);
      schedule();
    }, 150);
  }, { passive: true });

  document.body.classList.toggle('is-mobile', window.innerWidth < 760);
  updateHeader(window.scrollY || 0);
  schedule();

  /* QA: freeze hero at ?p= and expose state for capture */
  if (qaP !== null) {
    render();
    window.addEventListener('load', function () {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { render(); document.body.id = 'qa-ready'; });
      } else {
        render(); document.body.id = 'qa-ready';
      }
    });
  }
})();
