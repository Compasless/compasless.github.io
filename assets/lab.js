// The blog's faults, alive. Where a rule exists in our firmware, the same rule runs here. Everything else is a model, and says so.
(() => {
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, F = '"Host Grotesk","Helvetica Neue",Arial,sans-serif', RED = '#e5342f', INK = '#f2f3f3', DIM = '#a3a8ac';
const fit = c => { const r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * k), h = Math.round(r.height * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return k; };
const rnd = () => Math.random() * 2 - 1, cap = (x, a, b) => Math.max(a, Math.min(b, x));
let seed = 1; const hash = i => { const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
const see = (el, run) => { let on = 0, last = 0; const f = t => { if (!on) return; const d = Math.min(.05, (t - last) / 1000); last = t; run(d, t / 1000); requestAnimationFrame(f); }; new IntersectionObserver(([e]) => { const w = on; on = e.isIntersecting; if (on && !w) { last = performance.now(); requestAnimationFrame(f); } }, { rootMargin: '60px' }).observe(el); };

// ---- the traces: each fault as one line. fix goes 0 (broken) to 1 (fixed)
const T = {
  shake: (x, t, f) => { const a = 1 - f, b = Math.max(0, Math.sin(x * 5 - t * .7) + .35); return a * b * .62 * Math.sin(x * 58 - t * 10.7) + .04 * Math.sin(x * 9 - t); },
  radio: (x, t, f) => { const p = ((x * 9 - t * .9) % 1 + 1) % 1, q = Math.floor(x * 9 - t * .9), alive = x < .42 || hash(q) < f * 2.2 - 1.1; return alive && p < .5 ? -.55 : .12; },
  noise: (x, t, f) => (hash(Math.floor(x * 150 - t * 14)) * .75) * (1 - f) + .03 * Math.sin(x * 12 - t),
  flick: (x, t, f) => { const s = Math.sin(x * 40 - t * 5) + .6 * Math.sin(x * 23 - t * 3.1); return (1 - f) * (s > 0 ? -.5 : .5); },
  sink: (x, t, f) => { const u = x * 1.25; const up = .6 - 1.15 * cap(u / .5, 0, 1); return u < .5 ? up : -.55 + (1 - f) * 1.25 * cap((u - .55) / .6, 0, 1) + .02 * Math.sin(x * 30 - t * 2); },
  sun: (x, t, f) => (1 - f) * (.5 * Math.sin(x * 14 - t * 1.6 + 2 * Math.sin(x * 5 - t * .8)) - .1) + .03 * hash(Math.floor(x * 190)),
  lens: (x, t, f) => 0,
  learn: (x, t, f) => { const k = cap((x - .3) * 1, 0, 1), c = f ? 1 - f + f * .12 : 1; return x < .3 ? -.45 : -.45 + .9 * (1 - Math.exp(-k / (.05 + .5 * (1 - f)))); }
};
document.querySelectorAll('canvas[data-trace]').forEach(c => {
  const k = c.dataset.trace, big = c.hasAttribute('data-big'), g = c.getContext('2d'), a = c.closest('a'); let fix = 0, to = 0, held = 0;
  if (a) { for (const e of ['pointerenter', 'focus']) a.addEventListener(e, () => { to = 1; }); for (const e of ['pointerleave', 'blur']) a.addEventListener(e, () => { to = 0; }); }
  const touch = matchMedia('(hover: none)').matches;
  const draw = t => {
    const d = fit(c), W = c.width, H = c.height, m = H / 2; g.clearRect(0, 0, W, H); g.lineJoin = 'round';
    if (k === 'learn') { g.strokeStyle = '#4a5157'; g.lineWidth = d * 1.5; g.setLineDash([5 * d, 5 * d]); g.beginPath(); g.moveTo(0, m - .45 * m); g.lineTo(W * .3, m - .45 * m); g.lineTo(W * .3, m + .45 * m); g.lineTo(W, m + .45 * m); g.stroke(); g.setLineDash([]); }
    if (k === 'sink' || k === 'radio') { g.strokeStyle = '#3a4147'; g.lineWidth = d; g.beginPath(); const y = k === 'sink' ? m - .72 * m : m + .12 * m; g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = fix > .5 ? INK : RED; g.lineWidth = (big ? 3 : 2.4) * d;
    if (k === 'lens') { const w = .62 - .165 * (1 - fix) + .01 * Math.sin(t), y = Math.min(m * .9, W * .5 * w); g.beginPath(); g.moveTo(W * .96, m - y); g.lineTo(W * .06, m); g.lineTo(W * .96, m + y); g.stroke(); g.strokeStyle = '#4a5157'; g.lineWidth = 1.5 * d; g.setLineDash([5 * d, 5 * d]); g.beginPath(); const y2 = Math.min(m * .98, W * .5 * .62); g.moveTo(W * .96, m - y2); g.lineTo(W * .06, m); g.lineTo(W * .96, m + y2); g.stroke(); g.setLineDash([]); return; }
    g.beginPath(); const n = Math.min(W / d, 900); let o = null;
    for (let i = 0; i <= n; i++) { const x = i / n, y = m + T[k](x, t, fix) * m * .9; if ((k === 'flick' || k === 'radio') && o !== null && Math.abs(y - o) > 2) g.lineTo(x * W, o); g.lineTo(x * W, y); o = y; } g.stroke();
  };
  if (quiet) { draw(1); return; }
  see(c, (dt, t) => { if (big || touch) { held += dt; to = held % 9 > 5.5 ? 1 : 0; } fix += (to - fix) * Math.min(1, dt * 5); draw(t); });
});

// ---- shared parts for the experiments
const lab = (k, html, start) => document.querySelectorAll(`[data-lab="${k}"]`).forEach(b => { b.innerHTML = html; start(b, b.querySelector('canvas'), b.querySelector('canvas').getContext('2d'), s => b.querySelector(s)); });
const slide = (n, a, b, s, v, id = 'a') => `<label><span>${n}</span><input data-${id} type="range" min="${a}" max="${b}" step="${s}" value="${v}"><output></output></label>`;
const tick = (n, id, on) => `<label class="tick"><input data-${id} type="checkbox"${on ? ' checked' : ''}><span>${n}</span></label>`;
const word = (g, s, x, y, k, col = INK, z = 15, al = 'left', w = 500) => { g.fillStyle = col; g.font = `${w} ${z * k}px ${F}`; g.textAlign = al; g.fillText(s, x, y); g.textAlign = 'left'; };
const line = (g, a, x, y, col, w) => { g.beginPath(); for (let i = 0; i < a.length; i++) g.lineTo(x(i), y(a[i])); g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
const robot = new Image(); robot.src = document.querySelector('script[src*="lab.js"]').src.replace(/lab\.js.*/, 'arati_side.webp');
const hull = (g, x, y, w, r = 0) => { if (!robot.naturalWidth) return; const h = w * robot.naturalHeight / robot.naturalWidth; g.save(); g.translate(x, y); g.rotate(r); g.drawImage(robot, -w / 2, -h / 2, w, h); g.restore(); };

// ---- the switch: power_witness.h
lab('radio', `<canvas role="img" aria-label="Arati at a chosen depth, with the state of its radio, its motors and its switch"></canvas><div class="ctl">${slide('Depth', 0, 40, 1, 0)}<button type="button">Turn the switch off</button>${tick('Let the motors vouch', 'w', 1)}<p role="status"></p></div>`, (b, c, g, q) => {
  const CLEAR = 0, CUT = 1, UNKNOWN = 2, NAME = ['clear', 'cut', 'unknown']; let depth = 0, cut = 0, age = 0, prev = CLEAR, armed = 1, quietFor = 0, spin = 0, kill = 0;
  const state = (fresh, kill, armed, on, prev, esc, use) => { if (fresh) return kill ? CUT : CLEAR; if (!on || !armed || prev !== CLEAR || !use) return UNKNOWN; return (esc & use) === use ? CLEAR : UNKNOWN; };
  const inp = q('[data-a]'), btn = q('button'); inp.oninput = () => { q('output').textContent = inp.value + ' cm'; }; inp.oninput();
  btn.onclick = () => { cut = cut ? 0 : 1; if (!cut) { armed = 1; prev = CLEAR; age = depth < 15 ? 0 : 1.9; } btn.textContent = cut ? 'Turn it on and arm again' : 'Turn the switch off'; };
  see(b, (dt, t) => {
    depth += (+inp.value - depth) * Math.min(1, dt * 3); const heard = depth < 15; if (heard) { age = 0; kill = cut; } else age += dt; quietFor = cut ? quietFor + dt : 0;
    const esc = quietFor > .5 ? 0 : 127, s = state(age < 2, kill, armed, q('[data-w]').checked, prev, esc, 127); if (s !== prev && s !== CLEAR) armed = 0; if (!cut && !armed && heard) { armed = 1; } prev = armed || s !== CLEAR ? s : prev; const go = s === CLEAR && armed && !cut; if (go) prev = CLEAR; spin += dt * (go ? 26 : 0);
    const k = fit(c), W = c.width, H = c.height, top = H * .2, y = top + 10 * k + depth / 40 * (H * .6), tall = W < H * 1.2, rx = tall ? W * .36 : W * .3; g.fillStyle = '#0d0f11'; g.fillRect(0, 0, W, H); g.fillStyle = '#063a52'; g.fillRect(0, top, W, H);
    g.strokeStyle = 'rgba(255,255,255,.45)'; g.setLineDash([6 * k, 6 * k]); g.lineWidth = k; g.beginPath(); const yl = top + 10 * k + 15 / 40 * H * .6; g.moveTo(0, yl); g.lineTo(W, yl); g.stroke(); g.setLineDash([]); word(g, '15 cm: radio stops here', 14 * k, yl - 8 * k, k, '#cfe0e6', 14);
    g.lineWidth = 2.5 * k; for (let i = 0; i < 4; i++) { const p = (t * .8 + i / 4) % 1, r = p * W * .2; g.strokeStyle = heard ? `rgba(255,255,255,${.7 * (1 - p)})` : `rgba(229,52,47,${p < .25 ? .8 : 0})`; g.beginPath(); g.arc(rx, y, r, -2.3, -.84); g.stroke(); }
    hull(g, rx, y + 6 * k, W * (tall ? .5 : .3), go ? Math.sin(t * 2) * .01 : 0);
    const x = tall ? W * .1 : W * .6, y0 = tall ? H * .72 : H * .34, R = [['Radio', age < 2 ? (kill ? 'says: off' : heard ? 'says: on' : 'last word ' + age.toFixed(1) + ' s ago') : 'silent', age < 2], ['Motors answering', (esc ? 7 : 0) + ' of 7', esc], ['The board believes', NAME[s], s === CLEAR], ['Thrusters', go ? 'pushing' : 'stopped', go]];
    R.forEach(([a, v, ok], i) => { const yy = y0 + i * (tall ? 25 : 40) * k; word(g, a, x, yy, k, '#cfe0e6', tall ? 14 : 16); word(g, v, x + (tall ? 150 : 180) * k, yy, k, ok ? '#fff' : '#ff8a7f', tall ? 15 : 18, 'left', 650); });
    const say = cut ? (go ? '' : 'The power is cut. It stops, and it stays stopped until you arm it again.') : go ? (age > 2 ? 'No radio, but all seven motors answer. So the power is on.' : 'It hears the radio. All is well.') : 'It heard nothing for two seconds and nobody vouched. A healthy robot, refusing to push.'; if (q('p').textContent !== say) q('p').textContent = say;
  });
});

// ---- speed from a noisy sensor: depth_estimator.h
lab('noise', `<canvas role="img" aria-label="Depth readings of a still robot, and the speed worked out from them"></canvas><div class="ctl">${slide('Sensor noise', 0, 3, .1, 2)}${tick('Join both sensors', 'w', 0)}<p role="status"></p></div>`, (b, c, g, q) => {
  const N = 240, Z = Array(N).fill(.2), V = Array(N).fill(0); let z = .2, v = 0, bias = 0, left = 0, clock = 0, still = 0, arrived = 0; const raw = [.2, .2, .2], inp = q('[data-a]'), w = 3; inp.oninput = () => { q('output').textContent = '±' + (+inp.value).toFixed(1) + ' cm'; }; inp.oninput();
  see(b, dt => {
    left += dt; while (left > .05) { left -= .05; const m = .2 + rnd() * inp.value / 100; raw.push(m); raw.shift();
      for (let i = 0; i < 10; i++) { const a = .05 + rnd() * .04 - bias; z += v * .005; v += a * .005; } const e = m - z; z += 3 * w * e * .05; v += 3 * w * w * e * .05; bias -= w * w * w * e * .05;
      const joined = q('[data-w]').checked, s = joined ? v : (raw[2] - raw[0]) / .1; Z.push(m); Z.shift(); V.push(s * 100); V.shift(); still = Math.abs(s) < .08 ? still + .05 : 0; arrived = still >= .3 ? Math.min(1, arrived + .2) : Math.max(0, arrived - .02); }
    const k = fit(c), W = c.width, H = c.height; g.fillStyle = '#063a52'; g.fillRect(0, 0, W, H); const x = i => i / (N - 1) * W, yz = d => H * .22 + (d - .2) / .035 * H * .13, yv = s => H * .7 - s / 45 * H * .22;
    g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0, yv(8), W, yv(-8) - yv(8)); line(g, Z, x, yz, '#8fc3d3', 2 * k); line(g, V, x, yv, !arrived ? '#ff6a5e' : '#fff', 3 * k);
    word(g, 'depth reading of a robot that is not moving', 14 * k, 24 * k, k, '#cfe0e6'); word(g, 'speed, worked out from it. The pale band is “still”', 14 * k, H * .43, k, '#cfe0e6'); const m = Math.max(...V.slice(-60).map(Math.abs)); word(g, `${m.toFixed(0)} cm/s at worst`, W - 14 * k, H - 16 * k, k, '#fff', 20, 'right', 650);
    const say = arrived ? 'Still for 0.3 seconds. The dive has arrived.' : 'Not still. The dive keeps waiting.'; if (q('p').textContent !== say) q('p').textContent = say; b.classList.toggle('bad', !arrived);
  });
});

// ---- a thruster that means it: reversal_gate.h
lab('gate', `<canvas role="img" aria-label="What the loop asks for, and what the motor gets"></canvas><div class="ctl">${slide('Reverse only above', 0, 12, .5, 0)}<button type="button">Ask for a real push</button><p role="status"></p></div>`, (b, c, g, q) => {
  const N = 260, A = Array(N).fill(0), O = Array(N).fill(0), inp = q('[data-a]'); let side = 0, left = 0, t0 = 0, n1 = 0, n2 = 0, push = 0, dir = 1, turn = 0, flips = []; inp.oninput = () => { q('output').textContent = (+inp.value).toFixed(1) + '%'; side = 0; }; inp.oninput(); q('button').onclick = () => { push = 1; dir = -dir; };
  const apply = (n, h) => { if (!(h > 0)) return n; const want = Math.sign(n); if (!want) return 0; if (!side || want === side) { side = want; return n; } if (Math.abs(n) < h) return 0; side = want; return n; };
  see(b, dt => {
    left += dt; while (left > .02) { left -= .02; t0 += .02; n1 += (rnd() * 6 - n1 * 5) * .02; push *= .985; if (push < .02) push = 0; const want = 1.7 * Math.sin(t0 * 11) + .9 * Math.sin(t0 * 6.1 + 1) + n1 * 1.2 + dir * push * 14;
      const raised = Math.abs(want) < .5 ? 0 : Math.sign(want) * Math.max(3, Math.abs(want)), got = apply(raised === 0 ? 0 : raised, 0) && (+inp.value ? (() => { const r = apply(want, +inp.value); return Math.abs(r) < .5 ? 0 : Math.sign(r) * Math.max(3, Math.abs(r)); })() : raised);
      const s = Math.sign(got), was = turn; if (s && was && s !== was) flips.push(t0); if (s) turn = s; A.push(want); A.shift(); O.push(got || 0); O.shift(); flips = flips.filter(x => x > t0 - 5); n2 += got * .02; }
    const k = fit(c), W = c.width, H = c.height, m = H * .5, y = v => m - v / 17 * H * .42, bw = W / N; g.fillStyle = '#063a52'; g.fillRect(0, 0, W, H); const h = +inp.value; g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(0, y(h), W, y(-h) - y(h));
    for (let i = 0; i < N; i++) { g.fillStyle = O[i] > 0 ? '#fff' : '#ff6a5e'; g.fillRect(i * bw, Math.min(m, y(O[i])), bw + .5, Math.abs(y(O[i]) - m)); } line(g, A, i => i * bw, y, '#8fc3d3', 2 * k);
    word(g, 'white: up. red: down. blue line: what was asked', 14 * k, 24 * k, k, '#cfe0e6'); const r = flips.length / Math.min(5, Math.max(1, t0)); word(g, `${r.toFixed(1)} reversals a second`, W - 14 * k, H - 16 * k, k, '#fff', 20, 'right', 650);
    const say = h < 1 ? 'It changes its mind all the time.' : h > 8 ? 'Very calm. But now it ignores requests that mattered.' : r < .4 ? 'Quiet. It reverses only when it is worth it.' : 'Better, but it still flickers.'; if (q('p').textContent !== say) q('p').textContent = say; b.classList.toggle('bad', r > 1.5);
  });
});

// ---- where is the surface?
lab('float', `<canvas role="img" aria-label="Arati rising to the surface and switching its motors off at a line"></canvas><div class="ctl">${slide('Counts as the surface', 2, 40, 1, 20)}<button type="button">Come up</button>${tick('A hull that floats', 'w', 0)}<p role="status"></p></div>`, (b, c, g, q) => {
  let z = .9, v = 0, on = 0, off = 0, said = 'It is waiting at the bottom.'; const inp = q('[data-a]'), FLOAT = .04; inp.oninput = () => { q('output').textContent = inp.value + ' cm'; }; inp.oninput(); q('button').onclick = () => { z = .9; v = 0; on = 1; off = 0; said = 'Coming up.'; };
  see(b, (dt, t) => {
    const L = inp.value / 100, light = q('[data-w]').checked; if (on && z <= L) { on = 0; off = 1; said = z > .06 && !light ? 'It thinks it has arrived. Motors off.' : 'At the surface. Motors off.'; }
    const drift = light ? -.07 : .06, want = on ? -.28 : off ? (z <= .062 ? (FLOAT - z) * 1.2 : drift) : 0; v += (want - v) * Math.min(1, dt * 2.2); z = cap(z + v * dt, FLOAT, .9); if (off && z > .87) said = 'And there it goes. It is on the floor.'; if (off && light && z < .07) said = 'It drifted the last part by itself. A floating hull forgives you.';
    const k = fit(c), W = c.width, H = c.height, top = H * .16, y = d => top + d * H * .8, tall = W < H * 1.2; g.fillStyle = '#0d0f11'; g.fillRect(0, 0, W, H); g.fillStyle = '#063a52'; g.fillRect(0, top, W, H); g.fillStyle = '#0b4d6b'; g.fillRect(0, y(.985), W, H);
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, top, W, y(L) - top); g.strokeStyle = '#ff8a7f'; g.lineWidth = 2 * k; g.beginPath(); g.moveTo(0, y(L)); g.lineTo(W, y(L)); g.stroke(); word(g, 'above this line it says “surfaced”', 14 * k, y(L) + 20 * k, k, '#ffb3ab', 14);
    if (on) { g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 9; i++) { const p = (t * 1.2 + i / 9) % 1; g.beginPath(); g.arc(W * .55 + hash(i) * W * .08, y(z) + H * (.05 + p * .16), (4 - 3 * p) * k, 0, 7); g.fill(); } }
    hull(g, W * .55, y(z), W * (tall ? .5 : .27), v * -.15); word(g, `${(z * 100).toFixed(0)} cm`, W - 14 * k, Math.max(y(z), 28 * k) + 6 * k, k, '#fff', 20, 'right', 650); if (q('p').textContent !== said) q('p').textContent = said; b.classList.toggle('bad', !!off && z > .2);
  });
});

// ---- the floor and the sun. two readings of the same two pictures, really calculated: one keeps the energy, one gives every size one vote
const M = 128, bitr = new Uint8Array(M), CO = new Float32Array(M / 2), SI = new Float32Array(M / 2); for (let i = 0; i < M; i++) { let r = 0; for (let j = 0; j < 7; j++) r |= (i >> j & 1) << (6 - j); bitr[i] = r; } for (let i = 0; i < M / 2; i++) { CO[i] = Math.cos(2 * Math.PI * i / M); SI[i] = -Math.sin(2 * Math.PI * i / M); }
const fft1 = (R, I, o, s, inv) => { for (let i = 0; i < M; i++) { const j = bitr[i]; if (j > i) { const a = o + i * s, b = o + j * s; let t = R[a]; R[a] = R[b]; R[b] = t; t = I[a]; I[a] = I[b]; I[b] = t; } } for (let n = 2; n <= M; n *= 2) { const h = n / 2, st = M / n; for (let i = 0; i < M; i += n) for (let j = 0; j < h; j++) { const c = CO[j * st], d = inv ? -SI[j * st] : SI[j * st], a = o + (i + j) * s, b = a + h * s, x = R[b] * c - I[b] * d, y = R[b] * d + I[b] * c; R[b] = R[a] - x; I[b] = I[a] - y; R[a] += x; I[a] += y; } } };
const fft2 = (R, I, inv) => { for (let y = 0; y < M; y++) fft1(R, I, y * M, 1, inv); for (let x = 0; x < M; x++) fft1(R, I, x, M, inv); };
const shift = (A, B, white) => { const R = new Float32Array(M * M), I = new Float32Array(M * M); for (let i = 0; i < M * M; i++) { let r = A.R[i] * B.R[i] + A.I[i] * B.I[i], m = A.R[i] * B.I[i] - A.I[i] * B.R[i]; if (white) { const h = Math.hypot(r, m) + 1e-6; r /= h; m /= h; } R[i] = r; I[i] = m; } R[0] = I[0] = 0; fft2(R, I, 1); let b = -1e9, p = 0; for (let i = 0; i < M * M; i++) { const x = i % M, y = i / M | 0, dx = Math.min(x, M - x), dy = Math.min(y, M - y); if (dx < 20 && dy < 20 && R[i] > b) { b = R[i]; p = i; } } let x = p % M, y = p / M | 0; const at = (u, w) => R[((w + M) % M) * M + (u + M) % M], s = (l, c, r) => (l - r) / (2 * (l - 2 * c + r) || 1); const fx = s(at(x - 1, y), b, at(x + 1, y)); x = x > M / 2 ? x - M : x; y = y > M / 2 ? y - M : y; return [x + cap(fx, -.5, .5), y]; };
lab('sun', `<canvas role="img" aria-label="A pool floor under moving sunlight, with two readings of the robot’s speed"></canvas><div class="ctl">${slide('Sun', 0, 100, 1, 70)}${slide('Swim', -20, 20, 1, 0, 'b')}<p role="status"></p></div>`, (b, c, g, q) => {
  const S = 256, floor = new Float32Array(S * S), pic = document.createElement('canvas'); pic.width = pic.height = M; const pg = pic.getContext('2d', { willReadFrequently: true }), im = pg.createImageData(M, M), cur = new Float32Array(M * M); let pos = 0, t0 = 0, old = null, wait = 0, a = 0, w = 0, away = 0, awayW = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) floor[y * S + x] = .5 + (x % 32 < 1 || y % 32 < 1 ? -.13 : 0) + rnd() * .075;
  const A = q('[data-a]'), B = q('[data-b]'), O = b.querySelectorAll('output'), lab = () => { O[0].textContent = A.value + '%'; O[1].textContent = B.value === '0' ? 'at rest' : B.value + ' cm/s'; }; A.oninput = B.oninput = lab; lab(); const PX = .5;   // cm of floor in one picture point
  see(b, dt => {
    t0 += dt; pos += B.value * dt / PX; const sun = A.value / 100, ip = Math.floor(pos), fr = pos - ip;
    for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const fx = x + ip, l = floor[(y & 255) * S + (fx & 255)] * (1 - fr) + floor[(y & 255) * S + (fx + 1 & 255)] * fr, X = x - t0 * 62, u = X * .085 + 1.5 * Math.sin(y * .06 + t0 * .5), v = y * .085 + 1.4 * Math.sin(X * .055 - t0 * .4), r = 1 - Math.abs(Math.sin(u + 1.1 * Math.sin(v))) , r2 = 1 - Math.abs(Math.sin(v * .9 + 1.2 * Math.sin(u * .8))), lit = sun * .62 * (r * r * r * r + r2 * r2 * r2 * r2 * .8), z = l + lit + rnd() * .012; cur[y * M + x] = z; const i = (y * M + x) * 4, h = Math.min(1, z * .82); im.data[i] = 30 + h * 205; im.data[i + 1] = 95 + h * 160; im.data[i + 2] = 120 + h * 135; im.data[i + 3] = 255; }
    wait += dt; if (wait > .1) { const n = { R: new Float32Array(M * M), I: new Float32Array(M * M), t: t0 }; let mean = 0; for (const z of cur) mean += z; mean /= M * M; for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) n.R[y * M + x] = (cur[y * M + x] - mean) * Math.sin(Math.PI * x / M) * Math.sin(Math.PI * y / M); fft2(n.R, n.I, 0);
      if (old) { const d = n.t - old.t, k1 = shift(old, n, 0), k2 = shift(old, n, 1); a += (-k1[0] * PX / d - a) * .5; w += (-k2[0] * PX / d - w) * .5; } old = n; wait = 0; }
    away += (a - B.value) * dt; awayW += (w - B.value) * dt; pg.putImageData(im, 0, 0);
    const k = fit(c), W = c.width, H = c.height, tall = W < H * 1.2, s = tall ? W : H; g.fillStyle = '#063a52'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.drawImage(pic, 0, 0, M, tall ? M * .62 : M, 0, 0, s, tall ? s * .62 : s);
    const x = tall ? 16 * k : s + 34 * k, y = tall ? W * .62 + 34 * k : H * .2, row = (n, v, yy, bad) => { word(g, n, x, yy, k, '#cfe0e6', 16); word(g, (Math.abs(v) < .5 ? '0' : v.toFixed(0)) + ' cm/s', x, yy + 38 * k, k, bad ? '#ff8a7f' : '#fff', 34, 'left', 600); };
    const e1 = Math.abs(a - B.value) > 3; row('Follow the strongest shapes', a, y, e1); row('One vote for every size', w, y + (tall ? 78 : 110) * k, Math.abs(w - B.value) > 3);
    const say = e1 ? 'The first reading follows the light. The second sees the floor.' : sun < .15 ? 'No sun. Both readings agree.' : 'Both hold, for now.'; if (q('p').textContent !== say) q('p').textContent = say; b.classList.toggle('bad', e1);
  });
});

// ---- learning a changed thruster: the sign of the miss
lab('learn', `<canvas role="img" aria-label="Two models learning the strength of one thruster"></canvas><div class="ctl">${slide('Real strength', 20, 100, 5, 100)}<button type="button">Clip a blade</button><p role="status"></p></div>`, (b, c, g, q) => {
  const N = 420, K = Array(N).fill(1), S = Array(N).fill(1), Q = Array(N).fill(1); let slow = 1, fast = 1, gain = .004, lean = 0, left = 0, tS = 0, tQ = 0, t0 = 0; const inp = q('[data-a]'), out = () => { q('output').textContent = inp.value + '%'; tS = tQ = 0; }; inp.oninput = out; out(); q('button').onclick = () => { inp.value = +inp.value > 60 ? 50 : 100; out(); q('button').textContent = +inp.value < 100 ? 'Mend it' : 'Clip a blade'; };
  see(b, dt => {
    left += dt * 20; while (left > 1) { left--; t0++; const real = inp.value / 100, m = real + rnd() * .14; slow += (m - slow) * .0075; const e = (m - fast) / .08; lean = cap(lean * .97 + e, -40, 40); if (Math.abs(lean) > 9 && gain < .05) gain = .3; fast += (m - fast) * gain; gain = Math.max(.0075, gain * .9); if (Math.abs(slow - real) > .1) tS++; if (Math.abs(fast - real) > .1) tQ++; K.push(real); K.shift(); S.push(slow); S.shift(); Q.push(fast); Q.shift(); }
    const k = fit(c), W = c.width, H = c.height, x = i => i / (N - 1) * W, y = v => H * .9 - v * H * .68; g.fillStyle = '#063a52'; g.fillRect(0, 0, W, H); line(g, K, x, y, 'rgba(255,255,255,.35)', 8 * k); line(g, S, x, y, '#ff6a5e', 3 * k); line(g, Q, x, y, '#fff', 3 * k);
    word(g, 'pale: the truth. red: forgets slowly. white: watches which way it leans', 14 * k, 24 * k, k, '#cfe0e6', W / k < 520 ? 12 : 15); const say = tS + tQ ? `Believed the old number for: red ${tS} s, white ${tQ} s.` : 'Both models agree with the truth.'; if (q('p').textContent !== say) q('p').textContent = say;
  });
});
})();
