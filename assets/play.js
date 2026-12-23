// things to play with: the depth loop, and one camera in air and in water
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fit = c => { const r = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), w = Math.round(r.width * k), h = Math.round(r.height * k); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return k; };
const wide = '"Compasless Wide", Arial, sans-serif', text = '"Compasless Text", Arial, sans-serif', home = document.querySelector('script[src*="play.js"]').src.replace(/play\.js.*/, '');
document.querySelectorAll('[data-tune]').forEach(box => {
  box.innerHTML = '<canvas role="img" aria-label="Arati holding its depth, with its path behind it and the output of the depth loop below"></canvas><div class="ctl"><label><span>Depth gain</span><input type="range" min="0.4" max="3" step="0.05" value="2"><output>2.00</output></label><button type="button">Push it down</button><p role="status"></p></div>';
  const c = box.firstChild, g = c.getContext('2d'), inp = box.querySelector('input'), out = box.querySelector('output'), say = box.querySelector('p'), d = new Dive(), N = 400, Z = [], U = [], im = new Image();
  im.src = home + 'arati_side.webp'; d.goal = .3; let kp = 2, on = 0, last = 0, left = 0, turn = 0, moved = 0;
  for (let i = 0; i < N; i++) { d.step(kp); Z.push(d.z); U.push(d.u); }
  const word = () => {   // what the last six seconds look like
    const L = U.slice(-300), m = L.reduce((a, b) => a + b) / 300, sd = Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / 300); let x = 0, s = 0;
    for (const u of L) { const v = u - m > .04 ? 1 : u - m < -.04 ? -1 : 0; if (v && v !== s) { x++; s = v; } }
    return sd > .16 ? [1, `Shaking, ${(x / 12).toFixed(1)} times a second`] : Math.abs(Z[N - 1] - .3) > .05 ? [0, 'Finding its depth'] : kp < .75 ? [0, 'Calm, but slow to answer a push'] : [0, 'Holding'];
  };
  const draw = () => {
    const k = fit(c), W = c.width, H = c.height, low = H * .74, y = z => H * .1 + z / .55 * (low - H * .1), X = W * .74, step = X / N, tall = W < H * 1.15; g.clearRect(0, 0, W, H);
    g.lineWidth = k; g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([6 * k, 6 * k]); g.beginPath(); g.moveTo(0, y(.3)); g.lineTo(W, y(.3)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#c3c7ca'; g.font = `${15 * k}px ${text}`; g.fillText('white: its depth. dashed: the 30 cm we asked for', 14 * k, 26 * k);
    g.beginPath(); for (let i = 0; i < N; i++) g.lineTo(i * step, y(Z[i])); g.strokeStyle = '#f2f3f3'; g.lineWidth = 3 * k; g.lineJoin = 'round'; g.stroke();
    const b = H * .87; g.beginPath(); for (let i = 0; i < N; i++) g.lineTo(i * step, b - U[i] / .55 * H * .1); g.strokeStyle = '#ff5b4d'; g.lineWidth = 2.5 * k; g.stroke(); g.fillStyle = '#ff8a7f'; g.fillText('red: what the depth loop asks the motors', 14 * k, H * .725);
    if (im.complete && im.naturalWidth) { const w = W * (tall ? .5 : .3), h = w * im.naturalHeight / im.naturalWidth; g.save(); g.translate(Math.min(X + w * .32, W - w * .5), y(Z[N - 1])); g.rotate(d.pitch); g.drawImage(im, -w / 2, -h / 2, w, h); g.restore(); }
  };
  const run = t => { if (!on) return; left = Math.min(.1, left + (t - last) / 1000); last = t; while (left >= .02) { left -= .02; d.step(kp); Z.push(d.z); U.push(d.u); Z.shift(); U.shift(); if (++turn % 25 === 0) { const [bad, w] = word(); say.textContent = w; box.classList.toggle('bad', !!bad); } } draw(); requestAnimationFrame(run); };
  inp.addEventListener('input', () => { kp = +inp.value; out.textContent = kp.toFixed(2); moved = 1; }); box.querySelector('button').addEventListener('click', () => { d.push = .55; });
  im.onload = draw; new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(run); } }).observe(c); say.textContent = word()[1]; box.classList.add('bad');
});
document.querySelectorAll('.lens').forEach(box => {
  const c = box.querySelector('canvas'), g = c.getContext('2d'), inp = box.querySelector('input'), out = box.querySelector('output');
  const draw = () => {
    const k = fit(c), W = c.width, H = c.height, z = +inp.value, m = W * .86 / 6.2, x0 = W * .05, y0 = H / 2, x = x0 + z * m, cone = (deg, fill) => { const r = W, a = deg / 2 * Math.PI / 180; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + r, y0 - r * Math.tan(a)); g.lineTo(x0 + r, y0 + r * Math.tan(a)); g.closePath(); g.fillStyle = fill; g.fill(); };
    g.clearRect(0, 0, W, H); cone(63.8, '#23282c'); cone(46.7, '#0e6f86'); g.fillStyle = '#f2f3f3'; g.fillRect(x0 - 16 * k, y0 - 9 * k, 20 * k, 18 * k);
    const half = .75 * m; g.fillStyle = '#c8201e'; g.fillRect(x - 3 * k, y0 - half - 5 * k, 6 * k, 10 * k); g.fillRect(x - 5 * k, y0 + half - 5 * k, 10 * k, 10 * k); g.fillRect(x - 5 * k, y0 - half - 5 * k, 10 * k, 10 * k); g.fillRect(x - 1.5 * k, y0 - half, 3 * k, half * 2);
    g.font = `${15 * k}px ${text}`; g.fillStyle = '#c3c7ca'; g.fillText('air', W * .22, y0 - W * .17 * Math.tan(27.5 * Math.PI / 180) - 0 * k); g.fillStyle = '#fff'; g.fillText('water', W * .22, y0 + 5 * k);
    const see = a => 2 * z * Math.tan(a / 2 * Math.PI / 180); out.textContent = `${z.toFixed(1)} m: ${see(63.8).toFixed(1)} m wide in air, ${see(46.7).toFixed(1)} m in water`;
  };
  inp.addEventListener('input', draw); addEventListener('resize', draw); draw();
});
