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
    desktop: { dir: 'frames/desktop/', count: 420, fine: 2, w: 1920, h: 1080 },
    mobile:  { dir: 'frames/mobile/',  count: 210, fine: 3, w: 900,  h: 1600 },
  };
  const root = document.documentElement, track = document.querySelector('[data-track]');
  const canvas = track.querySelector('canvas'), ctx = canvas.getContext('2d');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !ctx) return; // the still version stays
  root.classList.add('scrub');

  const portrait = matchMedia('(max-aspect-ratio: 4/5)');
  let labels = [];
  // text and its shade fade in and out where they stand
  const says = [...track.querySelectorAll('.say')], fade = () => { const v = innerHeight, y = scrollY; for (const s of says) { const r = { top: s.y0 - y, bottom: s.y1 - y }; if (r.bottom < -v || r.top > v * 2) continue; const a = Math.min(1, (.5 - r.top / v) / .45), z = s.classList.contains('end') ? 1 : (r.bottom / v - .62) / .36, k = Math.max(0, Math.min(1, a, z)); const o = (k * k * (3 - 2 * k)).toFixed(3); if (o !== s.o) s.firstElementChild.style.opacity = s.o = o; } };
  let set, imgs, run = 0, now = 0, drawn = null, ticking = false;

  // The film between the stills. Every still has pictures in between, packed as video, which the graphics chip opens in a few
  // thousandths of a second. The stills load thinly as a net underneath, and carry the page alone where this video cannot play.
  // Numbers here count the fine pictures; still number i is fine picture i * set.fine.
  const net = navigator.connection || {}, slim = net.saveData || /[23]g/.test(net.effectiveType || '') || net.downlink < 4; let kind = window.FRAMES || 'avif', more = () => {}, heading = 1;
  const fine = () => (set.count - 1) * set.fine + 1;
  function load() {
    const id = ++run; labels = []; const tag = document.createElement('script'); tag.src = set.dir + 'labels.js'; tag.onload = () => { if (id === run) { labels = window.ARATI_LABELS; drawn = null; wake(); } }; document.head.append(tag);
    if (imgs) for (const b of imgs) if (b) b.close();
    const mine = set, F = mine.fine, n = fine(), bits = imgs = new Array(n), files = new Array(n), asked = new Set(), opening = new Set(), dead = new Set(), small = innerWidth < 800;
    let busy = 0, wide = net.saveData ? 40 : 70, reel = null, tried = slim || window.FRAMES === 'webp', KEEP = small ? 18 : 26;
    const at = () => Math.round(target() * (n - 1)), here = () => Math.round(now * (n - 1)), url = i => mine.dir + kind + '/' + String(i / F + 1).padStart(4, '0') + '.' + kind;
    const other = () => { if (kind === 'webp') return; kind = 'webp'; if (id === run) load(); };   // a browser without AVIF
    const trim = () => { const held = []; for (let i = 0; i < n; i++) if (bits[i]) held.push(i); if (held.length <= KEEP) return; const c = here(), far = i => (i - c) * heading < 0 ? Math.abs(i - c) * 2.5 : Math.abs(i - c); held.sort((a, b) => far(b) - far(a)); for (const i of held.slice(0, held.length - KEEP)) if (bits[i] !== drawn) { bits[i].close(); bits[i] = undefined; } };
    const put = (i, b) => { if (id !== run) return b.close(); if (bits[i]) return b.close(); bits[i] = b; trim(); wake(); };

    // ---- the video ----
    const film = async () => {
      if (tried || !('VideoDecoder' in window)) return start(); tried = true;
      try {
        const j = await (await fetch(mine.dir + 'film/index.json')).json(), cfg = { codec: j.codec, codedWidth: j.w, codedHeight: j.h, description: Uint8Array.from(atob(j.desc), c => c.charCodeAt(0)), optimizeForLatency: true, hardwareAcceleration: 'prefer-hardware' };
        if (j.sizes.length !== n || !(await VideoDecoder.isConfigSupported(cfg)).supported || id !== run) return start();
        const G = j.gop, groups = Math.ceil(n / G), P = Math.ceil(n / j.seg), data = new Array(P), off = []; let o = 0; j.sizes.forEach((s, i) => { if (i % j.seg === 0) o = 0; off.push(o); o += s; });
        const stop = new AbortController(); let far = 2, quick = false, slow = 0, dec = null, job = null, sick = 0, copy = window.FRAMES === 'copy';
        // drawn straight from the decoder. a phone whose chip lends out only a few pictures at a time gets copies instead
        const twin = f => { const c = new OffscreenCanvas(j.w, j.h); c.getContext('2d').drawImage(f, 0, 0); f.close(); return c.transferToImageBitmap(); };
        const make = () => { dec = new VideoDecoder({ output: f => put(f.timestamp, copy ? twin(f) : f), error: () => { dec = null; if (++sick > 2) { reel = null; KEEP = small ? 18 : 26; start(); } } }); dec.configure(cfg); };
        KEEP = 36;
        const full = g => { for (let i = g * G; i < Math.min(n, g * G + G); i++) if (!bits[i]) return false; return true; }, has = g => data[g * G / j.seg | 0] instanceof ArrayBuffer;
        // open one group of pictures; in a fast jump only its first picture
        const open = async (g, one) => {
          if (!dec || dec.state !== 'configured') make(); const p = g * G / j.seg | 0, end = one ? g * G + 1 : Math.min(n, g * G + G), mine = dec;
          for (let i = g * G; i < end; i++) dec.decode(new EncodedVideoChunk({ type: i % G ? 'delta' : 'key', timestamp: i, data: new Uint8Array(data[p], off[i], j.sizes[i]) }));
          let bell; const late = new Promise(r => { bell = setTimeout(r, 2500, true); });
          if (await Promise.race([dec.flush(), late])) {   // stuck: give every picture back and try once with copies, then without video
            for (let i = 0; i < n; i++) if (bits[i]) { bits[i].close(); bits[i] = undefined; } drawn = null; try { mine.close(); } catch (e) {} dec = null; if (copy) { reel = null; KEEP = small ? 18 : 26; } copy = true; wake();
          }
          clearTimeout(bell);
        };
        const next = () => {
          const c = here(), goal = at(), gap = goal - c; if (Math.abs(gap) > 1) heading = Math.sign(gap); const g = Math.floor(c / G), h = heading, L = [];
          if (Math.abs(gap) > G * 3) { const z = Math.floor((c + gap * .35) / G); if (has(z) && !bits[z * G]) return [z, true]; L.push(Math.floor(goal / G)); }
          L.push(g, g + h, g + 2 * h, g - h);
          for (const q of L) if (q >= 0 && q < groups && has(q) && !full(q)) return [q, false]; return null;
        };
        const fetchNext = () => {
          const c = at() / j.seg | 0; let p = -1; for (let d = 0; d <= far && p < 0; d++) for (const k of [c + d * heading, c - d * heading]) if (k >= 0 && k < P && data[k] === undefined) { p = k; break; }
          if (p < 0) return; data[p] = 1; busy++; const t0 = performance.now(); fetch(`${mine.dir}film/${p}.bin?v=${j.v}`, { signal: stop.signal }).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { data[p] = b; clearTimeout(slow); const rate = b.byteLength / (performance.now() - t0); if (rate > 700 && !net.saveData) far = P; if (rate < 350 && !quick) return light(); quick = true; }, () => { setTimeout(() => { data[p] = undefined; }, 3000); }).then(() => { busy--; more(); });
        };
        // a slow line: the light stills alone move better than a film that arrives late
        const light = () => { if (id !== run || quick) return; reel = null; stop.abort(); KEEP = small ? 18 : 26; more(); };
        slow = setTimeout(light, 1600);
        reel = () => {
          while (busy < (quick ? 2 : 1) && data.includes(undefined)) { const b = busy; fetchNext(); if (busy === b) break; }
          if (job) return; const w = next(); if (!w) return;
          job = open(...w).catch(() => {}).then(() => { job = null; if (id !== run || !reel) { try { dec && dec.close(); } catch (e) {} return; } more(); });
        };
        for (let p = 0; p < P; p++) data[p] = undefined;
      } catch (e) { reel = null; }
      start();
    };

    // ---- the stills ----
    const S = i => Math.round(i / F) * F;
    const near = (reach, step) => { step *= F; const c = Math.round(at() / step) * step; for (let d = 0; d <= reach; d += step) for (const i of [c + d * heading, c - d * heading]) if (i >= 0 && i < n && !asked.has(i)) return i; return -1; };
    const unpack = () => {
      const c = S(here()), gap = S(at()) - c; if (gap) heading = Math.sign(gap); const list = [];
      if (reel) { let best = -1; for (let d = 0; d < 80 && best < 0; d += F) for (const i of [c + d, c - d]) if (files[i]) { best = i; break; } if (best >= 0 && !nearby(c, Math.abs(best - c))) list.push(best); }
      else {
        const step = Math.max(1, Math.round(Math.abs(gap) / F / 14)) * F, from = c + S(gap * .4); if (!bits[c + gap]) list.push(c + gap);
        for (let d = 0; d < 11; d++) { list.push(from + d * step * heading); if (d < 6) list.push(from - d * F * heading); }
        if (!files[c + gap]) for (let d = F; d < 40 * F; d += F) if (files[c + gap - d] || files[c + gap + d]) { list.push(files[c + gap - d] ? c + gap - d : c + gap + d); break; }
      }
      if (!bits.some(Boolean)) for (let d = 0; d < n; d += F) list.push(c + d, c - d);   // nothing on show yet: take whatever has arrived
      for (const i of list) {
        if (opening.size > (reel ? 0 : 3)) return; if (!files[i] || bits[i] || opening.has(i) || dead.has(i)) continue; opening.add(i);
        createImageBitmap(files[i]).then(b => { opening.delete(i); put(i, b); if (id === run) unpack(); }, () => { opening.delete(i); dead.add(i); if (!bits.some(Boolean)) other(); });
      }
    };
    const nearby = (c, d) => { for (let i = Math.max(0, c - d); i <= Math.min(n - 1, c + d); i++) if (bits[i]) return true; return false; };
    let going = 0, got = 0; const t0 = performance.now();
    more = () => {
      if (id !== run) return; if (reel) reel(); unpack();
      while (going < (reel ? 2 : 6)) {
        let i; if ((i = near(n, 16)) < 0 && (reel || (i = near(n, 4)) < 0 && (i = near(wide * F, 1)) < 0)) return;
        asked.add(i); going++;
        fetch(url(i)).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { files[i] = b; if (++got === 12 && performance.now() - t0 < 1200 && !net.saveData) wide = n; }, () => {}).then(() => { going--; more(); });
      }
    };
    const start = () => { if (id === run) { more(); wake(); } };
    { const i = S(at()); asked.add(i); going++; fetch(url(i)).then(r => r.blob()).then(b => { files[i] = b; }, () => {}).then(() => { going--; if (id === run) unpack(); }); }   // the first thing you see
    film();
  }
  const nearest = i => { for (let d = 0; d < imgs.length; d++) for (const k of [i - d, i + d]) if (imgs[k]) return [imgs[k], k]; return null; };
  const moved = () => {};
  let y0 = 0, tall = 1; const measure = () => { const y = scrollY, r = track.getBoundingClientRect(); y0 = r.top + y; tall = Math.max(1, r.height - innerHeight); for (const s of says) { const q = s.getBoundingClientRect(); s.y0 = q.top + y; s.y1 = q.bottom + y; } }; measure();
  const target = () => Math.min(1, Math.max(0, (scrollY - y0) / tall));

  // part labels. c is where the text goes: R and L are columns at the edges, T above, B below, M beside the part
  function tags(i, W, H, x0, y0, w, h) {
    const q = W / canvas.clientWidth, small = set === SETS.mobile, fs = (small ? 12.5 : 14) * q, lh = fs * 1.35, seen = { R: [], L: [] }, out = [];
    for (const l of labels) {
      const k = i - l.f, u = Math.floor(k), A = l.p[u]; if (!A) continue; const B = l.p[u + 1] || A, z = k - u, p = [A[0] + (B[0] - A[0]) * z, A[1] + (B[1] - A[1]) * z];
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
    const hit = nearest(Math.round(now * (fine() - 1)));
    more();
    if (hit && hit[0] !== drawn) {
      const [im, at] = hit, W = canvas.width, H = canvas.height, s = Math.max(W / set.w, H / set.h), w = set.w * s, h = set.h * s;
      ctx.clearRect(0, 0, W, H);
      // frames are flat on black: "lighten" keeps the page's own background behind them
      ctx.fillStyle = '#0d0f11'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighten';
      ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); ctx.globalCompositeOperation = 'source-over';
      tags(at / set.fine, W, H, (W - w) / 2, (H - h) / 2, w, h); drawn = im;
    }
    ticking = now !== goal; if (ticking) requestAnimationFrame(tick); else last = 0;
  }
  const wake = () => { if (!ticking) { ticking = true; requestAnimationFrame(tick); } };
  function fit() {
    measure();
    const q = Math.min(devicePixelRatio || 1, 2), want = portrait.matches ? SETS.mobile : SETS.desktop;
    canvas.width = Math.round(canvas.clientWidth * q); canvas.height = Math.round(canvas.clientHeight * q); drawn = null;
    if (want !== set) { set = want; load(); }
    wake();
  }
  addEventListener('scroll', () => { wake(); fade(); moved(); more(); }, { passive: true }); fade(); moved(); addEventListener('resize', fit); addEventListener('load', () => { measure(); fade(); wake(); });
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
