// Arati in 3D: turn it, zoom, look inside, run the thrusters. Loaded only when somebody opens it.
import * as T from 'three';
import { GLTFLoader } from './three/GLTFLoader.js';
import { OrbitControls } from './three/OrbitControls.js';
import { RoomEnvironment } from './three/RoomEnvironment.js';

const box = document.getElementById('v3d'), stage = box.querySelector('.v3d-stage'), note = box.querySelector('.v3d-note');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const r = new T.WebGLRenderer({ antialias: true }); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
r.domElement.tabIndex = 0; r.domElement.setAttribute('role', 'img'); r.domElement.setAttribute('aria-label', '3D model of Arati. Arrow keys turn it, plus and minus zoom.'); stage.prepend(r.domElement);
const s = new T.Scene(); s.background = new T.Color('#24282b');
const pm = new T.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .03).texture; s.environmentIntensity = .75;
const lamp = (x, y, z, i) => { const l = new T.DirectionalLight(0xffffff, i); l.position.set(x, y, z); s.add(l); }; lamp(4, 7, 5, 2.2); lamp(-6, 3, -5, 1.6); lamp(0, -5, 2, .5);
const cam = new T.PerspectiveCamera(30, 1, .1, 200), orb = new OrbitControls(cam, r.domElement);
orb.enableDamping = true; orb.dampingFactor = .07; orb.enablePan = false; orb.autoRotate = !calm; orb.autoRotateSpeed = .9;
orb.addEventListener('start', () => { orb.autoRotate = false; goal = null; });

let R = 4, goal = null, inside = 0, wantInside = 0, speed = 0, run = false, props = [], skins = [], live = false, last = 0;
const VIEW = { start: [.85, .38, .75], side: [1, .02, 0], top: [.001, 1, 0], front: [0, .06, -1], under: [.35, -.8, .5] };
const far = () => R / Math.sin(T.MathUtils.degToRad(15)) / Math.min(1, cam.aspect * .92) * .7;
function look(name, jump) { const p = new T.Vector3(...VIEW[name]).normalize().multiplyScalar(far()); if (jump || calm) { cam.position.copy(p); goal = null; } else goal = new T.Spherical().setFromVector3(p); }
function zoom(k) { goal = null; const d = T.MathUtils.clamp(cam.position.length() * k, orb.minDistance, orb.maxDistance); cam.position.setLength(d); }
function size() { const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
new ResizeObserver(size).observe(stage);

const now = new T.Spherical();
function draw(t) {
  if (!live) return; requestAnimationFrame(draw);
  const dt = Math.min(.05, (t - last) / 1000); last = t;
  if (goal) { // glide to a chosen view the short way round
    now.setFromVector3(cam.position); const k = 1 - Math.exp(-dt * 6); let a = goal.theta - now.theta; a = Math.atan2(Math.sin(a), Math.cos(a));
    now.theta += a * k; now.phi += (goal.phi - now.phi) * k; now.radius += (goal.radius - now.radius) * k; now.makeSafe(); cam.position.setFromSpherical(now); if (Math.abs(a) + Math.abs(goal.phi - now.phi) < .003) goal = null;
  }
  if (inside !== wantInside) { inside = calm ? wantInside : inside + Math.sign(wantInside - inside) * Math.min(Math.abs(wantInside - inside), dt * 2.2); for (const [m, low] of skins) { m.opacity = 1 - (1 - low) * inside; if (m.transparent !== inside > 0) { m.transparent = inside > 0; m.needsUpdate = true; } m.depthWrite = inside < .5; } }
  speed += ((run ? 1 : 0) - speed) * (1 - Math.exp(-dt * 2.5)); if (speed > .001) for (const [o, ax, d] of props) o.rotation[ax] += d * speed * dt * 17;
  orb.update(); r.render(s, cam);
}
async function load() {
  const res = await fetch('model/arati.glb.gz'); if (!res.ok) throw Error(res.status);
  const total = +res.headers.get('content-length') || 0; let got = 0;
  const count = new TransformStream({ transform(c, o) { got += c.byteLength; note.textContent = total ? `Loading the model, ${Math.min(100, Math.round(got / total * 100))}%` : 'Loading the model'; o.enqueue(c); } });
  // some servers unpack .gz on the way: look at the first bytes to know which one arrived
  const raw = await new Response(res.body.pipeThrough(count)).arrayBuffer(), b = new Uint8Array(raw, 0, 2);
  const data = b[0] === 0x1f && b[1] === 0x8b ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : raw;
  const root = (await new GLTFLoader().parseAsync(data, '')).scene, bb = new T.Box3().setFromObject(root), c = bb.getCenter(new T.Vector3()), hold = new T.Group();
  root.position.sub(c); hold.add(root); s.add(hold); R = bb.getSize(new T.Vector3()).length() / 2;
  orb.minDistance = R * .9; orb.maxDistance = R * 9;
  const LOW = { foam_shell: .1, red_fairing: .2, dry_tube: .08 };
  root.traverse(o => {
    const m = /^prop_([xyz])_(\d+)/.exec(o.name); if (m && o.isMesh) props.push([o, { x: 'x', y: 'z', z: 'y' }[m[1]], m[2] % 2 ? 1 : -1]);
    if (!o.isMesh) return; const g = LOW[o.name] ? o.name : LOW[o.parent.name] ? o.parent.name : ''; if (!g || (g === 'dry_tube' && !/^(poly|dark|glass)/.test(o.material.name))) return;
    if (o.material.name === 'glass') return; o.material = o.material.clone(); skins.push([o.material, LOW[g]]);
  });
  size(); look('start', true); note.textContent = matchMedia('(pointer: coarse)').matches ? 'Drag to turn, pinch to zoom' : 'Drag to turn, scroll to zoom'; box.classList.add('ready');
}
const press = { side: () => look('side'), top: () => look('top'), front: () => look('front'), under: () => look('under'), in: () => zoom(.82), out: () => zoom(1.22), reset: () => { look('start'); set('inside', false); set('run', false); } };
const set = (k, v) => { box.querySelector(`[data-do=${k}]`).setAttribute('aria-pressed', v); if (k === 'inside') wantInside = v ? 1 : 0; else run = v; };
box.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; const k = b.dataset.do; if (k in press) { orb.autoRotate = false; press[k](); } else set(k, b.getAttribute('aria-pressed') !== 'true'); });
r.domElement.addEventListener('keydown', e => { const k = { ArrowLeft: [-.16, 0], ArrowRight: [.16, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (k) { now.setFromVector3(cam.position); now.theta += k[0]; now.phi += k[1]; now.makeSafe(); cam.position.setFromSpherical(now); } else if (e.key === '+' || e.key === '=') zoom(.88); else if (e.key === '-') zoom(1.14); else return; orb.autoRotate = false; goal = null; e.preventDefault(); });
box.addEventListener('close', () => { live = false; });
const ready = load();
export async function open() { await ready; if (!box.open) return; size(); live = true; last = performance.now(); requestAnimationFrame(draw); r.domElement.focus({ preventScroll: true }); window.__v3d = { cam, props, skins, info: r.info }; }
