/* Dylan Barnett — portfolio site behaviour (plain JavaScript, no libraries) */
(function () {
  'use strict';
  var FILMS = {"tc4": ["assets/video/full/juve.mp4", "Juventus", "Partnership film", "16/9", "1:05"], "tc5": ["assets/video/full/lakers.mp4", "LA Lakers", "Partnership film", "16/9", "0:47"], "tc1": ["assets/video/full/arsenal.mp4", "Arsenal", "Partnership film", "16/9", "1:26"], "tc2": ["assets/video/full/barca.mp4", "FC Barcelona", "Partnership film", "16/9", "1:36"], "tc3": ["assets/video/full/manutd.mp4", "Manchester United", "Partnership film", "16/9", "1:36"], "tc14": ["assets/video/full/mercedes.mp4", "Mercedes-AMG F1", "Partnership film", "16/9", "1:41"], "tc12": ["assets/video/full/olympics.mp4", "Olympic Games", "Partnership film", "16/9", "1:37"], "tc6": ["assets/video/full/sailgp.mp4", "SailGP", "Partnership film", "16/9", "1:22"], "tc13": ["assets/video/full/ajax.mp4", "Ajax", "Partnership film", "16/9", "2:06"], "tc7": ["assets/video/full/nzr.mp4", "New Zealand Rugby", "Partnership film", "16/9", "1:44"], "tc8": ["assets/video/full/liga.mp4", "Liga Portugal", "Partnership film", "16/9", "1:38"], "tc9": ["assets/video/full/fifaplus.mp4", "FIFA+", "Partnership film", "16/9", "1:06"], "tc10": ["assets/video/full/let.mp4", "Ladies European Tour", "Partnership film", "16/9", "1:10"], "tc11": ["assets/video/full/gb1.mp4", "GB1", "Partnership film", "16/9", "0:30"], "sh1": ["assets/video/full/soho_s.mp4", "Soho Sun Chasers", "Social film", "4/5", "1:00"], "sh2": ["assets/video/full/soho_m.mp4", "Morning, Noon, Night", "Social film", "9/16", "0:30"], "sh3": ["assets/video/full/soho_b.mp4", "Brighton Beach House", "Social film", "9/16", "0:38"], "fl1": ["assets/video/full/missuni.mp4", "Miss Universe Great Britain", "Documentary feature · Shot & edited", "16/9", "2:56"], "fl2": ["assets/video/full/lloyds.mp4", "Lloyds Banking Group", "Internal training film", "16/9", "2:16"], "fl3": ["assets/video/full/wedding.mp4", "Wedding film", "Shot & edited", "4/3", "4:12"]};
  var LISTS = [[["assets/video/so1.mp4", "Sean O'Malley", "contain"], ["assets/video/so4.mp4", "Volkanovski & Makhachev", "cover"], ["assets/video/so7.mp4", "England v Mexico", "cover"]], [["assets/video/so6.mp4", "Israel Adesanya", "cover"], ["assets/video/so5.mp4", "Anime edit", "cover"]], [["assets/video/so2.mp4", "Conor McGregor", "cover"], ["assets/video/so3.mp4", "Max Holloway", "cover"], ["assets/video/social.mp4", "Islam Makhachev", "cover"]]];

  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  function reduce() { return !!(mq && mq.matches); }
  var App = { mq: mq, sound: false, cc: true };
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function play(v) { try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }

  /* ---------- scroll reveal ---------- */
  var rio = null;
  function revealKey(k) { $$('.rk-' + k).forEach(function (e) { e.classList.remove('wait'); }); }
  function setupReveal() {
    if (rio) { rio.disconnect(); rio = null; }
    if (reduce() || typeof IntersectionObserver === 'undefined') {
      $$('.wait').forEach(function (e) { e.classList.remove('wait'); });
      return;
    }
    rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { revealKey(en.target.getAttribute('data-reveal')); rio.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal]').forEach(function (e) { rio.observe(e); });
  }

  /* ---------- muted previews play only while on screen ---------- */
  var vio = null;
  function setupVideos() {
    if (vio) { vio.disconnect(); vio = null; }
    var vids = $$('video').filter(function (v) { return v.id !== 'fvid'; });
    vids.forEach(function (v) {
      if (v.id === 'reelv' && App.sound) return;
      v.muted = true; v.setAttribute('muted', '');
    });
    if (reduce()) { vids.forEach(function (v) { v.pause(); }); return; }
    if (typeof IntersectionObserver === 'undefined') { vids.forEach(play); return; }
    vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) play(en.target); else en.target.pause(); });
    }, { threshold: 0.2 });
    vids.forEach(function (v) { vio.observe(v); });
  }

  /* ---------- social phones: each plays its playlist in turn ---------- */
  var ph = [0, 0, 0];
  $$('video[data-slot]').forEach(function (v) {
    var i = +v.getAttribute('data-slot');
    v.addEventListener('ended', function () {
      var L = LISTS[i];
      ph[i] = (ph[i] + 1) % L.length;
      var c = L[ph[i]];
      v.src = c[0];
      v.style.objectFit = c[2];
      v.setAttribute('aria-label', c[1] + ' social edit');
      $$('[data-ptitle="' + i + '"]').forEach(function (e) { e.textContent = c[1]; });
      if (!reduce()) play(v);
    });
  });

  /* ---------- work filters ---------- */
  $$('[data-f]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f');
      $$('[data-f]').forEach(function (x) {
        var on = x === b;
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
        x.style.background = on ? '#f5f5f7' : 'transparent';
        x.style.color = on ? '#000000' : '#d2d2d7';
        x.style.borderColor = on ? '#f5f5f7' : '#424245';
      });
      $$('[data-grp]').forEach(function (g) { g.hidden = !(f === 'all' || g.getAttribute('data-grp') === f); });
      $$('[data-grp]:not([hidden]) .wait').forEach(function (e) { e.classList.remove('wait'); });
      setTimeout(setupVideos, 30);
    });
  });

  /* ---------- scroll-linked header, reel and progress bar ---------- */
  var ticking = false;
  var heroEl = $('#heroInner'), reelEl = $('#reelScale'), progEl = $('#progBar');
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      var d = document.documentElement;
      var max = Math.max(1, d.scrollHeight - (window.innerHeight || 0));
      if (progEl) progEl.style.width = Math.min(100, Math.max(0, (y / max) * 100)).toFixed(2) + '%';
      var t = reduce() ? 0 : Math.min(y, 640) / 640;
      if (heroEl) {
        heroEl.style.opacity = (1 - t * 0.85).toFixed(3);
        heroEl.style.transform = 'translateY(' + (t * 120).toFixed(1) + 'px) scale(' + (1 - t * 0.06).toFixed(4) + ')';
      }
      if (reelEl) reelEl.style.transform = 'scale(' + (reduce() ? 1 : (0.9 + 0.1 * Math.min(1, y / 460))).toFixed(4) + ')';
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- before / after slider ---------- */
  var si = $('#splitInput');
  if (si) {
    var setSplit = function () {
      var v = Math.max(0, Math.min(100, Number(si.value)));
      $('#splitBefore').style.clipPath = 'inset(0 ' + (100 - v).toFixed(1) + '% 0 0)';
      $('#splitLine').style.left = v + '%';
    };
    si.addEventListener('input', setSplit);
    si.addEventListener('change', setSplit);
  }

  /* ---------- showreel controls ---------- */
  function setSound(on) {
    App.sound = on;
    $$('.s-on').forEach(function (e) { e.hidden = !on; });
    $$('.s-off').forEach(function (e) { e.hidden = on; });
    var b = $('[data-act="toggleSound"]');
    if (b) { b.classList.toggle('live', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  }
  App.heard = false;
  function toggleSound() {
    var v = $('#reelv');
    if (!v) return;
    var on = !App.sound;
    if (on) {
      v.muted = false; v.removeAttribute('muted');
      if (!App.heard) { App.heard = true; try { v.currentTime = 0; } catch (e) {} }
      play(v);
    } else { v.muted = true; }
    setSound(on);
  }
  function toggleCc() {
    App.cc = !App.cc;
    var fr = $('.rframe');
    if (fr) fr.classList.toggle('nocc', !App.cc);
    var b = $('[data-act="toggleCc"]');
    if (b) b.setAttribute('aria-pressed', App.cc ? 'true' : 'false');
  }
  function goFull() {
    var v = $('#reelv');
    if (!v) return;
    if (!App.sound) toggleSound();
    try {
      if (v.requestFullscreen) { var p = v.requestFullscreen(); if (p && p.catch) p.catch(function () {}); }
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    } catch (e) {}
  }
  var acts = { toggleSound: toggleSound, toggleCc: toggleCc, goFull: goFull };
  $$('[data-act]').forEach(function (b) {
    var fn = acts[b.getAttribute('data-act')];
    if (fn) b.addEventListener('click', fn);
  });

  /* ---------- full-film player ---------- */
  var lb = $('#lb'), fv = $('#fvid'), lastFocus = null, prevOv = '';
  function openFilm(k) {
    var fm = FILMS[k];
    if (!fm || !lb) return;
    var r = $('#reelv');
    if (r && !r.muted) { r.muted = true; setSound(false); }
    lastFocus = document.activeElement;
    $('#lbTitle').textContent = fm[1];
    $('#lbSub').textContent = fm[2] + ' · ' + fm[4];
    $('#lbV').style.aspectRatio = fm[3];
    $('#lbIn').style.width = 'min(1280px, 100%, calc((min(100vh, 1000px) - 200px) * ' + fm[3] + '))';
    fv.src = fm[0];
    lb.hidden = false;
    prevOv = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    fv.muted = false;
    play(fv);
    setTimeout(function () { var c = $('#fclose'); if (c) c.focus(); }, 60);
  }
  function closeFilm() {
    if (!lb || lb.hidden) return;
    try { fv.pause(); } catch (e) {}
    fv.removeAttribute('src');
    try { fv.load(); } catch (e) {}
    lb.hidden = true;
    document.body.style.overflow = prevOv || '';
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) { lastFocus.focus(); } }
  }
  $$('[data-film]').forEach(function (b) {
    b.addEventListener('click', function () { openFilm(b.getAttribute('data-film')); });
  });
  if (lb) {
    $('#fclose').addEventListener('click', closeFilm);
    lb.addEventListener('click', function (e) { if (e.target === lb) closeFilm(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeFilm(); });
  }

  /* ---------- timeline tunnel header + reel captions/timecode ---------- */
  function startTunnel() {

    const cv = document.getElementById('tunnel');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    const wrap = cv.parentNode;
    const cues = [[0.6, 2.59, "Looking for a video editor?"], [3.35, 5.31, "Then you're in the right place."], [6.3, 9.77, "I'm Dylan Barnett,\nSenior Video Editor at Two Circles."], [10.5, 13.36, "I've cut films for some\nof the biggest names in sport."], [13.9, 18.89, "FC Barcelona, Arsenal, and even the Olympics,\njust to name a few."], [20.5, 22.94, "And before that, Soho House."], [27.1, 28.15, "But I don't just cut."], [29.0, 30.16, "I design the sound,"], [30.8, 34.85, "track it, roto it, comp it,"], [35.8, 40.59, "and with a degree in animation,\nI make the type move too."], [41.7, 45.94, "Outside the day job, I film weddings\nand edit for brands and talent."], [47.6, 50.33, "And I shoot it as well, on my own kit."], [51.1, 52.15, "From first frame"], [53.4, 54.57, "to final export,"], [55.0, 56.0, "I've got you."], [56.4, 57.4, "Dylan Barnett."], [58.1, 59.4, "Let's make it happen."]];
    let seed = 20261222;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const L = 90, W = 1.9, H = 1, ZN = 0.32, ZF = 46, GUT = 0.11;
    const pal = ['255,255,255', '64,210,255', '255,70,170', '150,112,255', '80,228,170', '41,151,255'];
    const lanes = [];
    const surf = (k, n, gain) => {
      for (let i = 0; i < n; i++) {
        const clips = [];
        let z = rnd() * 4;
        while (z < L - 0.5) {
          const len = 0.45 + rnd() * rnd() * 6.5;
          if (z + len > L) break;
          const acc = rnd() < 0.15 ? 1 + Math.floor(rnd() * 5) : 0;
          clips.push([z, len, acc, 0.5 + rnd() * 0.5]);
          z += len + (rnd() < 0.3 ? 0.5 + rnd() * 3.2 : 0.05 + rnd() * 0.1);
        }
        lanes.push({ k, i, n, clips, gain });
      }
    };
    surf('f', 20, 1); surf('c', 20, 0.5); surf('l', 8, 0.6); surf('r', 8, 0.6);
    const P = (ln, u, out) => {
      const a = (ln.i + u) / ln.n;
      if (ln.k === 'f') { out[0] = -W + 2 * W * a; out[1] = -H; }
      else if (ln.k === 'c') { out[0] = -W + 2 * W * a; out[1] = H; }
      else if (ln.k === 'l') { out[0] = -W; out[1] = -H + 2 * H * a; }
      else { out[0] = W; out[1] = H - 2 * H * a; }
    };
    const A = [0, 0], B = [0, 0];
    const T = this.tun = { t: 0, px: 0, py: 0, tpx: 0, tpy: 0, vis: true, w: 0, h: 0, vy: 0, dpr: 1, last: 0, cap: '', tc: '' };
    const size = () => {
      const r = wrap.getBoundingClientRect();
      const hero = document.getElementById('top');
      T.dpr = Math.min(1.5, window.devicePixelRatio || 1);
      T.w = Math.max(1, r.width); T.h = Math.max(1, r.height);
      cv.width = Math.round(T.w * T.dpr); cv.height = Math.round(T.h * T.dpr);
      T.vy = hero ? hero.offsetHeight * 0.5 : T.h * 0.35;
      T.f = Math.min(T.w * 0.5, (hero ? hero.offsetHeight : 800) * 0.72);
      draw();
    };
    const draw = () => {
      const w = T.w, h = T.h, f = T.f;
      ctx.setTransform(T.dpr, 0, 0, T.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2 + T.px * w * 0.022, cy = T.vy + T.py * h * 0.015;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.32);
      g.addColorStop(0, 'rgba(120,120,255,0.13)'); g.addColorStop(0.35, 'rgba(90,110,255,0.04)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const sy = window.scrollY || 0;
      const off = T.t * 0.8 + sy * 0.012;
      const fog = (z) => { const a = Math.max(0, 1 - z / ZF); const n = Math.min(1, (z - ZN) / 3.2); return a * a * n * n; };
      for (let li = 0; li < lanes.length; li++) {
        const ln = lanes[li];
        for (let ci = 0; ci < ln.clips.length; ci++) {
          const c = ln.clips[ci];
          let zs = ((c[0] - off) % L + L) % L;
          let ze = zs + c[1];
          if (zs > ZF || ze < ZN) continue;
          const head = zs >= ZN;
          if (zs < ZN) zs = ZN;
          if (ze > ZF) ze = ZF;
          const col = pal[c[2]];
          const base = (c[2] ? 0.34 : 0.07 * c[3]) * ln.gain;
          P(ln, GUT, A); P(ln, 1 - GUT, B);
          const segs = Math.max(1, Math.ceil((ze - zs) / 2.2));
          for (let k = 0; k < segs; k++) {
            const z0 = zs + (ze - zs) * k / segs, z1 = zs + (ze - zs) * (k + 1) / segs;
            const a = base * fog((z0 + z1) / 2);
            if (a < 0.004) continue;
            ctx.fillStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
            ctx.beginPath();
            ctx.moveTo(cx + f * A[0] / z0, cy - f * A[1] / z0);
            ctx.lineTo(cx + f * B[0] / z0, cy - f * B[1] / z0);
            ctx.lineTo(cx + f * B[0] / z1, cy - f * B[1] / z1);
            ctx.lineTo(cx + f * A[0] / z1, cy - f * A[1] / z1);
            ctx.closePath(); ctx.fill();
          }
          if (head) {
            const a = Math.min(0.7, base * 2.6 * fog(zs));
            if (a > 0.01) {
              ctx.strokeStyle = 'rgba(' + col + ',' + a.toFixed(3) + ')';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(cx + f * A[0] / zs, cy - f * A[1] / zs);
              ctx.lineTo(cx + f * B[0] / zs, cy - f * B[1] / zs);
              ctx.stroke();
            }
          }
        }
      }
    };
    const pad = (n) => (n < 10 ? '0' : '') + n;
    const ui = () => {
      const v = document.getElementById('reelv');
      if (!v) return;
      const ct = v.currentTime || 0;
      const fr = Math.floor(ct * 25);
      const tc = '00:' + pad(Math.floor(fr / 1500) % 60) + ':' + pad(Math.floor(fr / 25) % 60) + ':' + pad(fr % 25);
      if (tc !== T.tc) { T.tc = tc; const e = document.getElementById('reeltc'); if (e) e.textContent = tc; }
      let txt = '';
      for (let i = 0; i < cues.length; i++) { if (ct >= cues[i][0] && ct < cues[i][1]) { txt = cues[i][2]; break; } }
      if (txt !== T.cap) {
        const e = document.getElementById('reelcap');
        if (e) { if (txt) e.textContent = txt; e.className = txt ? 'rcap on' : 'rcap'; }
        T.cap = txt;
      }
      const b = document.getElementById('reelbar');
      if (b && v.duration) b.style.width = (ct / v.duration * 100).toFixed(2) + '%';
    };
    const loop = (now) => {
      T.raf = requestAnimationFrame(loop);
      const dt = T.last ? Math.min(0.05, (now - T.last) / 1000) : 0;
      T.last = now;
      const reduce = !!(this.mq && this.mq.matches);
      if (T.vis && !reduce) {
        T.t += dt;
        T.px += (T.tpx - T.px) * 0.04; T.py += (T.tpy - T.py) * 0.04;
        draw();
      }
      ui();
    };
    T.onResize = () => size();
    T.onMove = (e) => { if (e.pointerType && e.pointerType !== 'mouse') return; T.tpx = e.clientX / (window.innerWidth || 1) - 0.5; T.tpy = e.clientY / (window.innerHeight || 1) - 0.5; };
    T.onFs = () => { const v = document.getElementById('reelv'); if (v) v.controls = (document.fullscreenElement || document.webkitFullscreenElement) === v; };
    window.addEventListener('resize', T.onResize);
    window.addEventListener('pointermove', T.onMove, { passive: true });
    document.addEventListener('fullscreenchange', T.onFs);
    document.addEventListener('webkitfullscreenchange', T.onFs);
    if (typeof IntersectionObserver !== 'undefined') {
      T.io = new IntersectionObserver((en) => { en.forEach((x) => { T.vis = x.isIntersecting; }); });
      T.io.observe(wrap);
    }
    if (typeof ResizeObserver !== 'undefined') { T.ro = new ResizeObserver(() => size()); T.ro.observe(wrap); }
    size();
    T.raf = requestAnimationFrame(loop);
  
  }

  if (mq) {
    var onMq = function () { setupReveal(); setupVideos(); onScroll(); };
    if (mq.addEventListener) mq.addEventListener('change', onMq);
    else if (mq.addListener) mq.addListener(onMq);
  }
  setupReveal();
  setupVideos();
  startTunnel.call(App);
  onScroll();
})();
