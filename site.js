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

    const wall = document.getElementById('wall');
    const wrap = wall ? wall.closest('.tun-wrap') : null;
    const cues = [[0.6, 2.59, "Looking for a video editor?"], [3.35, 5.31, "Then you're in the right place."], [6.3, 9.77, "I'm Dylan Barnett,\nSenior Video Editor at Two Circles."], [10.5, 13.36, "I've cut films for some\nof the biggest names in sport."], [13.9, 18.89, "FC Barcelona, Arsenal, and even the Olympics,\njust to name a few."], [20.5, 22.94, "And before that, Soho House."], [27.1, 28.15, "But I don't just cut."], [29.0, 30.16, "I design the sound,"], [30.8, 34.85, "track it, roto it, comp it,"], [35.8, 40.59, "and with a degree in animation,\nI make the type move too."], [41.7, 45.94, "Outside the day job, I film weddings\nand edit for brands and talent."], [47.6, 50.33, "And I shoot it as well, on my own kit."], [51.1, 52.15, "From first frame"], [53.4, 54.57, "to final export,"], [55.0, 56.0, "I've got you."], [56.4, 57.4, "Dylan Barnett."], [58.1, 59.4, "Let's make it happen."]];
    const T = this.tun = { vis: true, last: -1, cap: '', tc: '' };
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
    const loop = () => {
      T.raf = requestAnimationFrame(loop);
      const reduce = !!(this.mq && this.mq.matches);
      if (wall && T.vis && !reduce) {
        const sy = Math.round((window.scrollY || 0) * 0.18);
        if (sy !== T.last) { T.last = sy; wall.style.transform = 'translate3d(0,' + sy + 'px,0)'; }
      }
      ui();
    };
    T.onFs = () => { const v = document.getElementById('reelv'); if (v) v.controls = (document.fullscreenElement || document.webkitFullscreenElement) === v; };
    document.addEventListener('fullscreenchange', T.onFs);
    document.addEventListener('webkitfullscreenchange', T.onFs);
    if (wrap && typeof IntersectionObserver !== 'undefined') {
      T.io = new IntersectionObserver((en) => { en.forEach((x) => { T.vis = x.isIntersecting; wall.classList.toggle('paused', !x.isIntersecting); }); });
      T.io.observe(wrap);
    }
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
