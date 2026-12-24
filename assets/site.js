// films play only while you can see them; anyone who prefers less motion gets the still picture
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, films = [...document.querySelectorAll('video[loop]')], button = document.querySelector('.film button');
const tall = matchMedia('(max-width: 900px), (max-aspect-ratio: 1/1)').matches;   // phones get a cut of their own
let off = calm;
const seen = new IntersectionObserver(es => es.forEach(e => { e.target.near = e.isIntersecting; set(e.target); }), { rootMargin: '10%' });
// a weak connection or a small screen gets the small film; with data saving on, only the still picture
const net = navigator.connection || {}, weak = net.saveData || /2g/.test(net.effectiveType || ''), light = weak || net.effectiveType === '3g' || (net.downlink || 0) < 9 || innerWidth < 700;
const fetchFilm = v => {
  if (v.src) return; if (tall && v.dataset.tall) { v.src = v.dataset.tall; return; } const big = v.dataset.src, small = v.dataset.small;
  if (!small || !light) { v.src = big; return; }
  v.src = small; if (weak || innerWidth < 700) return;
  // big screen, slow line: play the small film at once, fetch the sharp one behind it, then change over without a jump
  v.addEventListener('playing', () => fetch(big).then(r => r.blob()).then(f => { const n = v.cloneNode(); n.removeAttribute('poster'); n.muted = true; n.src = URL.createObjectURL(f); n.addEventListener('loadeddata', () => { n.currentTime = v.currentTime; n.addEventListener('seeked', () => { n.play().catch(() => {}); n.near = v.near; v.replaceWith(n); films[films.indexOf(v)] = n; if (!(mark && n.closest('.hero'))) { seen.unobserve(v); seen.observe(n); } }, { once: true }); }, { once: true }); n.load(); }).catch(() => {}), { once: true });
};
let ready = document.readyState === 'complete'; addEventListener('load', () => { ready = true; films.forEach(set); });
const set = v => { if (v.near && !off && ready && !(weak && !asked)) { fetchFilm(v); v.play().catch(() => {}); } else v.pause(); };
let asked = false;
const stills = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { stills.unobserve(e.target); e.target.poster = tall && e.target.dataset.tallposter || e.target.dataset.poster; } }), { rootMargin: '900px' });
const later = () => document.querySelectorAll('video[data-poster]').forEach(v => stills.observe(v));   // after the first screen is complete
document.readyState === 'complete' ? later() : addEventListener('load', later);
const mark = document.querySelector('.mark'), first = () => films.find(v => v.closest('.hero'));
films.forEach(v => { if (!(mark && v.closest('.hero'))) seen.observe(v); });
if (mark) new IntersectionObserver(([e]) => { first().near = e.isIntersecting; set(first()); }).observe(mark);
if (button) { const say = () => { button.textContent = off ? 'Play film' : 'Pause film'; }; if (weak) off = true; button.hidden = false; say(); button.addEventListener('click', () => { off = !off; asked = true; films.forEach(set); say(); }); }

// projects: the picture moves a little while its project is on screen
const pro = [...document.querySelectorAll('.project')];
if (pro.length && !calm) { let t = 0; const go = () => { t = 0; for (const p of pro) { const r = p.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) p.style.setProperty('--p', Math.max(0, Math.min(1, (innerHeight - r.top) / (r.height + innerHeight))).toFixed(4)); } }; addEventListener('scroll', () => { t = t || requestAnimationFrame(go); }, { passive: true }); go(); }
// repositories: last change, live from GitHub. If GitHub does not answer, the list stays as it is
const repos = [...document.querySelectorAll('[data-repo]')];
if (repos.length) fetch('https://api.github.com/orgs/Compasless/repos?per_page=100').then(r => r.ok ? r.json() : []).then(list => { for (const a of repos) { const r = list.find(x => x.name === a.dataset.repo); if (!r) continue; const e = document.createElement('em'), d = new Date(r.pushed_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); e.textContent = 'Updated ' + d + (r.stargazers_count > 1 ? ', ' + r.stargazers_count + ' stars' : ''); a.append(e); } }).catch(() => {});

// blocks rise a little as they arrive
const rv = [...document.querySelectorAll('.rv')];
if (rv.length && !calm) {
  document.documentElement.classList.add('js');
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add('in'); } }), { rootMargin: '0px 0px -6% 0px' });
  rv.forEach(el => io.observe(el));
}

// the film of our three parts: the name on the left follows the film, and a click goes to its place
const reel = document.querySelector('.reel');
if (reel) {
  const at = [0, 5.917, 10.083], rows = [...document.querySelectorAll('.parts li')], film = () => reel.querySelector('video');
  const show = () => { const v = film(), t = v.currentTime, n = at.findLastIndex(x => t >= x), end = at[n + 1] || v.duration || t + 1; rows.forEach((r, i) => { r.classList.toggle('on', i === n); r.style.setProperty('--k', i === n ? Math.min(1, (t - at[n]) / (end - at[n])).toFixed(3) : 0); }); };
  let run = 0; const tick = () => { show(); run = film().paused ? 0 : requestAnimationFrame(tick); };
  reel.addEventListener('play', () => { run = run || requestAnimationFrame(tick); }, true);
  rows.forEach((r, i) => r.firstElementChild.addEventListener('click', () => { const v = film(), go = () => { v.currentTime = at[i] + .05; show(); }; asked = true; if (!v.src) { fetchFilm(v); v.load(); } v.readyState ? go() : v.addEventListener('loadedmetadata', go, { once: true }); if (!off) v.play().catch(() => {}); }));
}

// the numbers under the slogan count up once
document.querySelectorAll('[data-n]').forEach((b, i) => {
  if (calm) return; const s = b.dataset.n, end = parseFloat(s.replace(/,/g, '')), dec = (s.split('.')[1] || '').replace(/\D/g, '').length, tail = s.replace(/[\d.,]+/, ''), show = v => { b.textContent = v.toLocaleString('en', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + tail; };
  b.setAttribute('aria-label', s); b.style.minWidth = b.offsetWidth + 'px'; show(0); let t0 = 0; const go = t => { t0 = t0 || t; const x = Math.min(1, Math.max(0, (t - t0 - 250 - i * 160) / 1700)); show(end * (1 - (1 - x) ** 4)); if (x < 1) requestAnimationFrame(go); else show(end); }; requestAnimationFrame(go);
});

// the robot you can pull at: 6 MB, so it comes only when you get near it, and on a slow line only when you ask
const ring = document.querySelector('.fight');
if (ring) { let asked3 = 0; const say3 = ring.querySelector('.say'), b3 = ring.querySelector('.go3'), get = () => { if (asked3++) return; b3.hidden = true; say3.textContent = 'Loading the robot'; import(new URL('assets/fight.js', document.baseURI)).then(m => m.ready).catch(e => { console.warn(e); say3.textContent = 'This browser cannot show the 3D robot.'; }); };
  b3.addEventListener('click', get); if (light) say3.textContent = 'A 3D model, about 6 MB.'; else { b3.hidden = true; new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); get(); } }, { rootMargin: '700px' }).observe(ring); } }
