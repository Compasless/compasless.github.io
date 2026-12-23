// films play only while you can see them; anyone who prefers less motion gets the still picture
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, films = [...document.querySelectorAll('video[loop]')], button = document.querySelector('.film button');
let off = calm;
const seen = new IntersectionObserver(es => es.forEach(e => { e.target.near = e.isIntersecting; set(e.target); }), { rootMargin: '10%' });
// a weak connection or a small screen gets the small film; with data saving on, only the still picture
const net = navigator.connection || {}, weak = net.saveData || /2g/.test(net.effectiveType || ''), light = weak || net.effectiveType === '3g' || (net.downlink || 0) < 9 || innerWidth < 700;
const fetchFilm = v => {
  if (v.src) return; const big = v.dataset.src, small = v.dataset.small;
  if (!small || !light) { v.src = big; return; }
  v.src = small; if (weak || innerWidth < 700) return;
  // big screen, slow line: play the small film at once, fetch the sharp one behind it, then change over without a jump
  v.addEventListener('playing', () => fetch(big).then(r => r.blob()).then(f => { const n = v.cloneNode(); n.removeAttribute('poster'); n.muted = true; n.src = URL.createObjectURL(f); n.addEventListener('loadeddata', () => { n.currentTime = v.currentTime; n.addEventListener('seeked', () => { n.play().catch(() => {}); n.near = v.near; v.replaceWith(n); films[films.indexOf(v)] = n; seen.unobserve(v); seen.observe(n); }, { once: true }); }, { once: true }); n.load(); }).catch(() => {}), { once: true });
};
let ready = document.readyState === 'complete'; addEventListener('load', () => { ready = true; films.forEach(set); });
// inside the opening window only the film that is showing runs
const hidden = v => { const w = v.closest('.win'); return w && (v.classList.contains('l3') ? w.dataset.on !== '3' : w.dataset.on > 1); };
const set = v => { if (v.near && !hidden(v) && !off && ready && !(weak && !asked)) { fetchFilm(v); v.play().catch(() => {}); } else v.pause(); };
let asked = false;
const stills = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { stills.unobserve(e.target); e.target.poster = e.target.dataset.poster; } }), { rootMargin: '900px' });
document.querySelectorAll('video[data-poster]').forEach(v => stills.observe(v));
films.forEach(v => seen.observe(v));
if (button) { const say = () => { button.textContent = off ? 'Play film' : 'Pause film'; }; if (weak) off = true; button.hidden = false; say(); button.addEventListener('click', () => { off = !off; asked = true; films.forEach(set); say(); }); }

// projects: the picture moves a little while its project is on screen
const pro = [...document.querySelectorAll('.project')];
if (pro.length && !calm) { let t = 0; const go = () => { t = 0; for (const p of pro) { const r = p.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) p.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight - r.top) / (r.height + innerHeight))).toFixed(4)); } }; addEventListener('scroll', () => { t = t || requestAnimationFrame(go); }, { passive: true }); go(); }
// repositories: last change, live from GitHub. If GitHub does not answer, the list stays as it is
const repos = [...document.querySelectorAll('[data-repo]')];
if (repos.length) fetch('https://api.github.com/orgs/Compasless/repos?per_page=100').then(r => r.ok ? r.json() : []).then(list => { for (const a of repos) { const r = list.find(x => x.name === a.dataset.repo); if (!r) continue; const e = document.createElement('em'), d = new Date(r.pushed_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); e.textContent = 'Updated ' + d + (r.stargazers_count > 1 ? ', ' + r.stargazers_count + ' stars' : ''); a.append(e); } }).catch(() => {});

// home: blocks rise as they arrive, the statement lights up word by word, figures count up
if (!calm) {
  const rv = [...document.querySelectorAll('.rv')], words = [...document.querySelectorAll('.lit .w')];
  if (rv.length || words.length) {
    document.documentElement.classList.add('js');
    const count = el => { const end = +el.dataset.n.replace(/,/g, ''), t0 = performance.now(); const tick = t => { const k = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(end * (1 - (1 - k) ** 3)).toLocaleString('en-US'); if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in'); e.target.querySelectorAll('[data-n]').forEach(count); }), { rootMargin: '0px 0px -12% 0px' });
    rv.forEach(el => io.observe(el));
    const light = () => { if (!words.length) return; const r = words[0].parentElement.getBoundingClientRect(), k = (innerHeight * .9 - r.top) / (innerHeight * .55); words.forEach((w, i) => w.classList.toggle('on', i < k * words.length)); };

    if (!document.querySelector('.flow .open')) { addEventListener('scroll', light, { passive: true }); light(); }
  }
}

// the opening: one move from the full film to a window beside the text
const open_ = document.querySelector('.flow .open');
if (open_) {
  document.documentElement.classList.add('js');
  const stage = open_.firstElementChild, win = stage.querySelector('.win'), front = stage.querySelector('.front'), tell = stage.querySelector('.tell'), text = tell.querySelector('.wrap'), W = [...tell.querySelectorAll('.w')], late = [...win.querySelectorAll('[data-late]')];
  const cl = x => Math.max(0, Math.min(1, x)), ease = x => x * x * (3 - 2 * x);
  // when each word lights up: the board, the software, the water
  const when = W.map((w, i) => i < 4 ? .02 + i * .07 : i < 7 ? .36 + (i - 4) * .08 : .64 + (i - 7) * .026);
  let tick = 0, fetched = 0;
  const fetchLate = () => { if (fetched) return; fetched = 1; late.forEach(i => { i.src = i.dataset.late; }); };
  const draw = () => {
    tick = 0; const w = stage.clientWidth, h = stage.clientHeight, p = cl(-open_.getBoundingClientRect().top / (open_.offsetHeight - h)), k = ease(cl(p / .36)), t = cl((p - .34) / .54);
    if (p > .01) fetchLate();
    const g = parseFloat(getComputedStyle(text).paddingLeft) + text.offsetLeft, tall = w <= 900 || w <= h;
    const tw = tall ? w - 2 * g : Math.min(w * .43, 900), th = tall ? h * .42 : Math.min(h * .68, tw * .82), tx = w - g - tw, ty = tall ? h * .09 : (h - th) / 2;
    // the window keeps its height, so the picture inside is cropped at the sides, never squeezed
    const s1 = Math.max(tw / w, th / h), s = 1 + (s1 - 1) * k, cx = (w - tw / s1) / 2 * k, cy = (h - th / s1) / 2 * k;
    win.style.transform = `translate(${((tx + tw / 2) - w / 2) * k}px,${((ty + th / 2) - h / 2) * k}px) scale(${s})`;
    win.style.clipPath = k ? `inset(${cy}px ${cx}px round ${22 * k / s}px)` : 'none';
    stage.style.setProperty('--front', cl(1 - p / .13)); front.classList.toggle('gone', p > .13);
    stage.style.setProperty('--tell', cl((p - .2) / .14));
    W.forEach((q, i) => q.classList.toggle('on', p > .34 && t >= when[i]));
    const on = p < .37 ? '0' : t < .34 ? '1' : t < .62 ? '2' : '3';
    if (on !== win.dataset.on) { win.dataset.on = on; films.forEach(set); }
  };
  const ask = () => { tick = tick || requestAnimationFrame(draw); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
}
