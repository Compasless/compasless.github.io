// Plays a numbered set of frames as the page scrolls, with part labels drawn on top. No libraries.
// ---- the pool film: two cameras, one clock ----
(() => {
  const dive = document.getElementById('dive'), deck = document.getElementById('deck'), marks = [...document.querySelectorAll('.marks button')];
  const sync = () => { if (Math.abs(deck.currentTime - dive.currentTime) > .15) deck.currentTime = dive.currentTime; };
  dive.addEventListener('play', () => { sync(); deck.play().catch(() => {}); });
  dive.addEventListener('pause', () => { deck.pause(); sync(); });
  dive.addEventListener('seeked', sync);
  dive.addEventListener('ratechange', () => { deck.playbackRate = dive.playbackRate; });
  dive.addEventListener('timeupdate', () => { sync(); let on = null; for (const b of marks) if (dive.currentTime >= +b.dataset.t - .05) on = b; for (const b of marks) b.classList.toggle('on', b === on); });
  for (const b of marks) b.addEventListener('click', () => { const go = () => { dive.currentTime = +b.dataset.t; dive.play().catch(() => {}); }; if (dive.readyState) go(); else { dive.addEventListener('loadedmetadata', go, { once: true }); dive.preload = 'auto'; dive.load(); } });
})();
// ---- the depth log: read any moment ----
(() => {
  const svg = document.querySelector('[data-dive]'), read = document.querySelector('.read'); if (!svg) return;
  const P = JSON.parse(svg.dataset.dive), cur = svg.querySelector('.cur'), rest = read.textContent;
  svg.addEventListener('pointermove', e => {
    const b = svg.getBoundingClientRect(), t = ((e.clientX - b.left) / b.width * 1000 - 56) / 920 * 12.1, q = P.reduce((a, c) => Math.abs(c[0] - t) < Math.abs(a[0] - t) ? c : a), x = 56 + q[0] / 12.1 * 920, y = 20 + (q[1] + 2) / 40 * 300;
    cur.setAttribute('visibility', 'visible'); cur.firstElementChild.setAttribute('x1', x); cur.firstElementChild.setAttribute('x2', x); cur.lastElementChild.setAttribute('cx', x); cur.lastElementChild.setAttribute('cy', y);
    read.textContent = q[0].toFixed(1) + ' s, ' + q[1].toFixed(1) + ' cm deep';
  });
  svg.addEventListener('pointerleave', () => { cur.setAttribute('visibility', 'hidden'); read.textContent = rest; });
})();
(() => {
  const SETS = {
    desktop: { dir: 'frames/desktop/', count: 420, w: 1920, h: 1080 },
    mobile:  { dir: 'frames/mobile/',  count: 210, w: 900,  h: 1600 },
  };
  const root = document.documentElement, track = document.querySelector('[data-track]');
  const canvas = track.querySelector('canvas'), ctx = canvas.getContext('2d');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ctx) return; // the still version stays
  root.classList.add('scrub');

  const portrait = matchMedia('(max-aspect-ratio: 4/5)');
  let labels = [];
  // text and its shade fade in and out where they stand
  const says = [...track.querySelectorAll('.say')], fade = () => { const v = innerHeight; for (const s of says) { const r = s.getBoundingClientRect(); if (r.bottom < -v || r.top > v * 2) continue; const a = Math.min(1, (.5 - r.top / v) / .45), z = s.classList.contains('end') ? 1 : (r.bottom / v - .62) / .36, k = Math.max(0, Math.min(1, a, z)); s.firstElementChild.style.setProperty('--in', (k * k * (3 - 2 * k)).toFixed(3)); } };
  let set, imgs, run = 0, now = 0, drawn = null, ticking = false;

  // Two sizes of every frame. The small set (about 15 KB each) comes first, so scrolling works on a weak connection.
  // The sharp frame is fetched where the reader stops, and all around the reader when the connection is quick.
  const net = navigator.connection || {};
  let low = [], quick = false, rest = 0, more = () => {};
  function load() {
    const id = ++run; labels = []; const tag = document.createElement('script'); tag.src = set.dir + 'labels.js'; tag.onload = () => { if (id === run) { labels = window.ARATI_LABELS; drawn = null; wake(); } }; document.head.append(tag);
    const mine = set, n = mine.count, small = low = new Array(n), sharp = imgs = new Array(n), askedLow = new Set(), askedSharp = new Set(), name = i => String(i + 1).padStart(4, '0') + '.webp', t0 = performance.now();
    let busy = 0, got = 0; const going = new Set();   // small pictures still on their way
    const at = () => Math.round(target() * (n - 1));
    const near = (asked, reach, step) => { const c = Math.round(at() / step) * step; for (let d = 0; d <= reach; d += step) for (const i of [c + d, c - d]) if (i >= 0 && i < n && !asked.has(i)) { asked.add(i); return i; } return -1; };
    const get = (list, asked, i, url) => {
      busy++; const im = new Image(), job = { im, i }; if (list === small) going.add(job); im.src = url;
      im.decode().then(() => { if (id !== run) return; list[i] = im; if (list === small && ++got === 12) quick = !net.saveData && performance.now() - t0 < 900; drawn = null; wake(); }, () => { if (job.cut) asked.delete(i); }).then(() => { going.delete(job); busy--; if (id === run) more(); });
    };
    more = () => {
      while (busy < 6) {
        let i;
        const c = at();
        // the reader has stopped: the sharp picture goes first and gets the line to itself
        const alone = !quick && got > 26;   // enough small ones to scroll with: the rest can wait
        if (rest && !sharp[c] && got && !askedSharp.has(c)) {
          askedSharp.add(c); if (alone) for (const j of going) { j.cut = 1; j.im.src = ''; }
          get(sharp, askedSharp, c, mine.dir + name(c)); continue;
        }
        if (rest && alone && !sharp[c]) return;
        // a thin small set, then sharp frames close by, then the rest of both
        if ((i = near(askedLow, n, 16)) < 0 && (i = near(askedLow, n, 4)) < 0) {
          if (got > 11 && (i = near(askedSharp, quick ? 40 : 6, 1)) >= 0) { get(sharp, askedSharp, i, mine.dir + name(i)); continue; }
          if ((i = near(askedLow, quick ? n : 60, 1)) < 0) return;
        }
        get(small, askedLow, i, mine.dir + 'low/' + name(i));
      }
    };
    more();
  }
  const nearest = i => { for (let d = 0; d < set.count; d++) for (const k of [i - d, i + d]) { if (imgs[k]) return [imgs[k], k, 1]; if (low[k]) { for (const q of [k - 1, k + 1]) if (d < 1 && imgs[q]) return [imgs[q], q, 1]; return [low[k], k, 0]; } } return null; };
  let still = 0; const moved = () => { rest = 0; clearTimeout(still); still = setTimeout(() => { rest = 1; more(); }, 70); };
  const target = () => { const r = track.getBoundingClientRect(); return Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); };

  // part labels. c is where the text goes: R and L are columns at the edges, T above, B below, M beside the part
  function tags(i, W, H, x0, y0, w, h) {
    const q = W / canvas.clientWidth, small = set === SETS.mobile, fs = (small ? 12.5 : 14) * q, lh = fs * 1.35, seen = { R: [], L: [] }, out = [];
    for (const l of labels) {
      const k = i - l.f, p = l.p[k]; if (!p) continue;
      const x = x0 + p[0] * w, y = y0 + p[1] * h; if (x < 6 || x > W - 6 || y < 70 * q || y > H * (small ? .72 : .97)) continue;
      const o = { l, x, y, ty: y, a: Math.min(1, (k + 1) / 5, (l.p.length - k) / 5) }; out.push(o); if (seen[l.c]) seen[l.c].push(o);
    }
    for (const s of [seen.R, seen.L]) { s.sort((a, b) => a.y - b.y); const gap = small ? lh * 1.7 : lh * 3; for (let j = 1; j < s.length; j++) s[j].ty = Math.max(s[j].ty, s[j - 1].ty + gap); const over = s.length ? s[s.length - 1].ty - H * (small ? .7 : .93) : 0; if (over > 0) for (const o of s) o.ty -= over; }
    ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
    const tf = `600 ${fs}px "Compasless Text", sans-serif`, sf = `400 ${fs * .84}px "Compasless Text", sans-serif`; let col = 0;
    for (const o of out) { ctx.font = tf; o.tw = ctx.measureText(o.l.t).width; if (!small) { ctx.font = sf; o.tw = Math.max(o.tw, ctx.measureText(o.l.u).width); } if (o.l.c === 'R') col = Math.max(col, o.tw); }
    for (const { l, x, y, ty, a, tw } of out) {
      let tx, by = ty, ex;
      if (l.c === 'R') { tx = small ? W - tw - 14 * q : Math.min(W - col - 26 * q, x0 + w - col - 26 * q); ex = tx - 8 * q; }
      else if (l.c === 'L') { tx = 24 * q; ex = tx + tw + 8 * q; }
      else if (l.c === 'M') { tx = Math.min(x + 60 * q, W - tw - 10 * q); by = y - 34 * q; ex = tx - 8 * q; }
      else { tx = Math.max(16 * q, Math.min(x + 26 * q, W - tw - 10 * q)); by = l.c === 'T' ? y - 78 * q : y + 88 * q; ex = tx - 8 * q; }
      if (by < 96 * q) continue;
      ctx.globalAlpha = a; const cy = by - fs * .32;
      for (const [c, lw] of [['#000', 3.4], ['#fff', 1.2]]) { ctx.strokeStyle = c; ctx.lineWidth = lw * q; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, cy); ctx.stroke(); }
      ctx.fillStyle = '#c8201e'; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5 * q; ctx.beginPath(); ctx.arc(x, y, 4 * q, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(13,15,17,.86)'; ctx.fillRect(tx - 8 * q, by - fs * 1.25, tw + 16 * q, (small ? 1.75 : 2.95) * fs);
      const put = (s, f, c, yy) => { ctx.font = f; ctx.fillStyle = c; ctx.fillText(s, tx, yy); };
      if (!small) put(l.u, sf, '#b4bccb', by + lh * .95);
      put(l.t, tf, '#fff', by);
    }
    ctx.globalAlpha = 1;
  }

  let last = 0;
  function tick(t) {
    // the follow speed is set in time, not in screen updates, so a slow computer keeps up too
    const goal = target(), gap = goal - now, dt = last ? Math.min(120, t - last) : 16; last = t;
    now = Math.abs(gap) < .0004 ? goal : now + gap * (1 - Math.exp(-dt / 75));
    const hit = nearest(Math.round(now * (set.count - 1)));
    if (hit && hit[0] !== drawn) {
      const [im, at] = hit, W = canvas.width, H = canvas.height, s = Math.max(W / set.w, H / set.h), w = set.w * s, h = set.h * s;
      ctx.clearRect(0, 0, W, H);
      // frames are flat on black: "lighten" keeps the page's own background behind them
      ctx.fillStyle = '#0d0f11'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighten';
      ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); ctx.globalCompositeOperation = 'source-over';
      tags(at, W, H, (W - w) / 2, (H - h) / 2, w, h); drawn = im;
    }
    ticking = now !== goal; if (ticking) requestAnimationFrame(tick); else last = 0;
  }
  const wake = () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } };
  function fit() {
    const q = Math.min(devicePixelRatio || 1, 2), want = portrait.matches ? SETS.mobile : SETS.desktop;
    canvas.width = Math.round(canvas.clientWidth * q); canvas.height = Math.round(canvas.clientHeight * q); drawn = null;
    if (want !== set) { set = want; load(); }
    wake();
  }
  addEventListener('scroll', () => { wake(); fade(); moved(); more(); }, { passive: true }); fade(); moved(); addEventListener('resize', fit);
  if (document.fonts) document.fonts.ready.then(() => { drawn = null; wake(); });
  fit(); now = target(); wake();
})();

// ---- the 3D model: nothing is downloaded until somebody asks for it ----
(() => {
  const box = document.getElementById('v3d'), note = box.querySelector('.v3d-note');
  document.querySelector('[data-v3d]').addEventListener('click', async () => { box.showModal(); document.documentElement.style.overflow = 'hidden'; try { (await import('./viewer.js')).open().catch(fail); } catch (e) { fail(e); } });
  const fail = e => { console.warn(e); note.textContent = 'The 3D model could not load in this browser.'; };
  box.querySelector('[data-close]').addEventListener('click', () => box.close());
  box.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
})();
