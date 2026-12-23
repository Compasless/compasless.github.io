// films play only while you can see them; anyone who prefers less motion gets the still picture
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, films = [...document.querySelectorAll('video[loop]')], button = document.querySelector('.film button');
let off = calm;
const seen = new IntersectionObserver(es => es.forEach(e => { e.target.near = e.isIntersecting; set(e.target); }), { rootMargin: '10%' });
const set = v => { if (v.near && !off) v.play().catch(() => {}); else v.pause(); };
films.forEach(v => seen.observe(v));
if (button) { const say = () => { button.textContent = off ? 'Play film' : 'Pause film'; }; button.hidden = false; say(); button.addEventListener('click', () => { off = !off; films.forEach(set); say(); }); }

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
    addEventListener('scroll', light, { passive: true }); light();
  }
}
