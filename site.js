'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const slides = all('[data-slide]');
const picture = $('#car');
let current = 0;
function view(i) {
  current = (i + slides.length) % slides.length;
  const btn = slides[current];
  for (const b of slides) b.setAttribute('aria-pressed', b === btn);
  picture.src = btn.querySelector('img').src;
  picture.alt = btn.dataset.alt;
  $('.view-name b').textContent = '0' + (current + 1);
  $('.view-name strong').textContent = btn.getAttribute('aria-label');
  if (!reduced.matches) picture.animate([{opacity:.3, transform:'translateY(5px)'}, {opacity:1, transform:'none'}], {duration:300,easing:'ease-out'});
}
$('.console').hidden = false;
slides.forEach((btn, i) => btn.onclick = () => view(i));
$('.arrows button').onclick = () => view(current - 1);
$('.arrows button:last-child').onclick = () => view(current + 1);
$('.console').onkeydown = e => {
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  view(current + (e.key === 'ArrowRight' ? 1 : -1));
  slides[current].focus({preventScroll:true});
};
let start;
$('.gallery').onpointerdown = e => { if(!e.isPrimary)return; start = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); };
$('.gallery').onpointerup = e => {
  if (e.isPrimary && Math.abs(e.clientX - start) > 42) view(current + Math.sign(start - e.clientX));
};

function single(root, onChange) {
  const nodes = all(root+' details');
  nodes.forEach((node, i) => {
    node.querySelector('summary').addEventListener('click', e => {
      e.preventDefault();
      nodes.forEach(n => n.open = n === node);
      onChange(node,i);
    });
  });
}
single('.pages', (_,index) => all('.exhibits figure').forEach((fig,i)=>fig.hidden = index !== i));
let inspect;
single('#layers', (node,index) => {
  if (inspect) inspect(+node.dataset.group);
  else {
    const still = $('#fallback');
    still.src='assets/arati/'+['exploded','roll','plan','exploded'][index]+'.webp';
    still.alt=['Arati’s separated parts.','Outboard roll propeller.','Plan view of the central housing.','Electronics exposed in the middle of the assembly.'][index];
  }
});
const assemble = async () => {
  try {
    const { mount } = await import('./viewer.js');
    inspect = await mount($('#model'));
    inspect(+$('#layers details[open]').dataset.group);
  } catch {
    $('#fallback').hidden = false;
    $('.tools').hidden = $('.scale').hidden = $('.axes').hidden = true;
    $('#model canvas')?.remove();
  }
};
if ('IntersectionObserver' in window) {
  const load = new IntersectionObserver(entries => {
    if (entries.some(e=>e.isIntersecting)) { load.disconnect(); assemble(); }
  }, {rootMargin:'180px'});
  load.observe($('#model'));
} else assemble();

// Both tracks share the submission edit's clock. Keep native seeking, captions and fullscreen.
const film = $('#mission'), deck = $('#deck'), play = $('.roll');
const links = all('.seeker a'), paths = all('[data-phase]');
const sync = (force=false) => {
  if (deck.readyState && (force || Math.abs(film.currentTime - deck.currentTime) > .18)) deck.currentTime = film.currentTime;
};
let last = -2;
function update() {
  const t=film.currentTime;
  $('#counter').textContent='00:'+String(Math.floor(t)).padStart(2,'0');
  let n = links.filter(a => +a.dataset.time <= t).length - 1;
  if (n !== last) {
    links.forEach((a,i) => i===n ? a.setAttribute('aria-current','step') : a.removeAttribute('aria-current'));
    paths.forEach((p,i) => p.classList.toggle('active',i===n));
    $('#caption').textContent = n<0 ? 'Follow the same run from the deck and below the surface.' : links[n].dataset.text;
    $('#phone-caption').textContent=$('#caption').textContent;
    last=n;
  }
  if (!film.seeking) sync();
}
function follow() {
  if (film.paused || film.ended) return;
  if (!deck.hasAttribute('src')) deck.src = deck.dataset.src;
  deck.muted = true;
  deck.playbackRate = film.playbackRate;
  sync();
  if (deck.paused) deck.play().catch(error=>{ if(error.name!=='AbortError')oneCamera(); });
}
$('#caption').textContent='Follow the same run from the deck and below the surface.';
$('.camera-a').hidden=false;
$('.cameras').classList.remove('single');
$('#phone-caption').textContent=$('#caption').textContent;
const oneCamera = () => {
  $('.camera-a').hidden = true;
  $('.cameras').classList.add('single');
  $('#caption').textContent = 'Underwater camera only. Choose a chapter to follow the run.';
  $('#caption').style.display = 'block';
};
deck.onerror=oneCamera;
function unavailable() {
  deck.pause();
  play.hidden=true;
  $('.film-error').hidden=false;
  $('.seeker').hidden=$('.phase').hidden=true;
  $('.cameras').hidden=true;
}
function runFilm(){
  film.play().catch(error=>{
    if (error.name==='NotSupportedError') unavailable();
    else if(film.paused && !film.error) play.hidden=false;
  });
}
film.querySelector('source').onerror=unavailable;
play.hidden=false;
play.onclick = runFilm;
film.onplay = () => { play.hidden=true; follow(); };
film.onplaying = follow;
deck.onloadedmetadata = () => sync(true);
film.onwaiting = film.onseeking = () => deck.pause();
film.onpause = () => {deck.pause();play.hidden=false;};
film.onerror=unavailable;
film.onseeked = () => {sync(true);update();follow();};
film.ontimeupdate = update;
film.onratechange = () => deck.playbackRate = film.playbackRate;
links.forEach(a => a.onclick = e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); film.currentTime = +a.dataset.time;
  runFilm();
});
$('.product .launch').onclick = e => {
  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) runFilm();
};
document.addEventListener('visibilitychange',()=>{if (document.hidden) film.pause()});
