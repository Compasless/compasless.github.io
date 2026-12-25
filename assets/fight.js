// "Try to knock it over": Arati in 3D. You pull with a spring; seven thrusters push back.
// Thruster places and directions: srot-control-board src/control/frames.h, frame 4 (metres). The hull's mass and the gains are a model.
import * as T from 'three';
import { GLTFLoader } from '../arati/three/GLTFLoader.js';
import { RoomEnvironment } from '../arati/three/RoomEnvironment.js';
const box = document.querySelector('.fight'), stage = box.querySelector('.stage'), say = box.querySelector('.say'), keys = [...box.querySelectorAll('[data-m]')], share = box.querySelector('[data-share]'), BIG = 15;   // newtons one thruster can give, in this model
const V = (x, y, z) => new T.Vector3(x, z, -y);            // hull: right, forward, up -> model: x, y up, -z forward
const M = [[0, .2605, .00745, 0, 0, 1], [.00835, .1757, -.00106, 1, 0, 0], [.00835, -.17736, -.00106, 1, 0, 0], [0, -.2585, .00745, 0, 0, 1], [0, -.32355, 0, 0, 1, 0], [.11557, -.0022, .0058, 0, 0, 1], [-.11594, -.0014, .0055, 0, 0, 1]].map(a => ({ r: V(a[0], a[1], a[2]), d: V(a[3], a[4], a[5]) }));
const NODE = ['prop_z_1', 'prop_x_5', 'prop_x_2', 'prop_z_4', 'prop_y_6', 'prop_z_7', 'prop_z_3'];
const COL = M.map(({ r, d }) => { const t = r.clone().cross(d); return [d.x, d.y, d.z, t.x * 5, t.y * 5, t.z * 5]; });   // what one newton from each does. turning counts five times so both kinds weigh alike
const broken = new Set(); let P;
const solve = use => {   // least-effort shares: B' (B B' + a little)^-1
  const A = [...Array(6)].map((_, i) => [...Array(12)].map((_, j) => j < 6 ? COL.reduce((s, c, m) => s + (use(m) ? c[i] * c[j] : 0), i === j ? 1e-3 : 0) : j - 6 === i ? 1 : 0));
  for (let i = 0; i < 6; i++) { let p = i; for (let k = i; k < 6; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; const d = A[i][i]; for (let j = 0; j < 12; j++) A[i][j] /= d; for (let k = 0; k < 6; k++) if (k !== i) { const f = A[k][i]; for (let j = 0; j < 12; j++) A[k][j] -= f * A[i][j]; } }
  return COL.map((c, m) => use(m) ? [...Array(6)].map((_, j) => c.reduce((s, v, i) => s + v * A[i][6 + j], 0)) : [0, 0, 0, 0, 0, 0]);
};
const plan = () => { P = solve(m => !(share.checked && broken.has(m))); };
plan();

const r3 = new T.WebGLRenderer({ antialias: true, alpha: true }); r3.toneMapping = T.ACESFilmicToneMapping; r3.toneMappingExposure = .82; stage.append(r3.domElement); r3.domElement.setAttribute('aria-hidden', 'true');
const s = new T.Scene(), pm = new T.PMREMGenerator(r3); s.environment = pm.fromScene(new RoomEnvironment(), .03).texture; s.environmentIntensity = .8;
for (const [x, y, z, i] of [[4, 7, 5, 2.4], [-6, 3, -5, 1.4], [0, -5, 2, .5]]) { const l = new T.DirectionalLight(0xffffff, i); l.position.set(x, y, z); s.add(l); }
const cam = new T.PerspectiveCamera(26, 1, .1, 200), hull = new T.Group(); s.add(hull);
const size = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; r3.setPixelRatio(Math.min(1.6, devicePixelRatio)); r3.setSize(w, h); cam.aspect = w / h; const d = Math.max(18, 22 / cam.aspect); cam.position.set(.62, .4, .68).normalize().multiplyScalar(d); cam.lookAt(0, 0, 0); const wide = cam.aspect > 1.1; cam.setViewOffset(w, h, wide ? -w * .13 : 0, wide ? h * .085 : h * .075, w, h); cam.updateProjectionMatrix(); };
new ResizeObserver(size).observe(stage);

// the body
const pos = new T.Vector3(), vel = new T.Vector3(), rot = new T.Quaternion(), om = new T.Vector3(), I = new T.Vector3(.5, .55, .13), u = Array(7).fill(0), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), inv = new T.Quaternion(), dq = new T.Quaternion();
let grab = null; const aim = new T.Vector3(), plane = new T.Plane(), ray = new T.Raycaster(), at = new T.Vector2();
const step = dt => {
  inv.copy(rot).invert(); const sg = rot.w < 0 ? -1 : 1;
  const F = a.set(-pos.x * 60 - vel.x * 60, -pos.y * 60 - vel.y * 60 + 6, -pos.z * 60 - vel.z * 60).applyQuaternion(inv), w = [F.x, F.y, F.z, (-rot.x * sg * 26 - om.x * 4.2) * 5, (-rot.y * sg * 20 - om.y * 4.4) * 5, (-rot.z * sg * 9 - om.z * 1.05) * 5];
  let top = BIG; const want = P.map(p => p.reduce((q, v, j) => q + v * w[j], 0)); for (const x of want) top = Math.max(top, Math.abs(x));
  const f = b.set(0, 0, 0), t = c.set(0, 0, 0); for (let m = 0; m < 7; m++) { const g = broken.has(m) ? 0 : want[m] * BIG / top; u[m] += (g - u[m]) * Math.min(1, dt / .06); const [x, y, z, p, q, r] = COL[m]; f.x += x * u[m]; f.y += y * u[m]; f.z += z * u[m]; t.x += p * u[m] / 5; t.y += q * u[m] / 5; t.z += r * u[m] / 5; }
  f.applyQuaternion(rot); f.y -= 6;                                    // a slightly heavy hull
  if (grab) { const h = grab.clone().applyQuaternion(rot), pull = aim.clone().sub(h).sub(pos).multiplyScalar(300).clampLength(0, 85); f.add(pull); t.add(h.cross(pull).applyQuaternion(inv)); }
  f.addScaledVector(vel, -26); vel.addScaledVector(f, dt / 22); pos.addScaledVector(vel, dt); pos.clampLength(0, .4);
  om.x += (t.x - om.x * 1.1) / I.x * dt; om.y += (t.y - om.y * 1.1) / I.y * dt; om.z += (t.z - om.z * .22 - 1.1 * Math.sin(2 * Math.atan2(rot.z, rot.w)) * .6) / I.z * dt; om.clampLength(0, 9);
  dq.set(om.x * dt / 2, om.y * dt / 2, om.z * dt / 2, 1); rot.multiply(dq).normalize();
};
const hit = e => { const q = stage.getBoundingClientRect(); at.set((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2); ray.setFromCamera(at, cam); };
let proxy; stage.addEventListener('pointerdown', e => { if (!proxy) return; hit(e); const h = ray.intersectObject(proxy)[0]; if (!h) return; grab = hull.worldToLocal(h.point.clone()).multiplyScalar(.1); aim.copy(h.point).multiplyScalar(.1); plane.setFromNormalAndCoplanarPoint(cam.getWorldDirection(a).clone(), h.point); stage.setPointerCapture(e.pointerId); stage.classList.add('held'); e.preventDefault(); });
stage.addEventListener('pointermove', e => { if (!grab) return; hit(e); const p = ray.ray.intersectPlane(plane, a); if (p) aim.copy(p).multiplyScalar(.1); });
stage.addEventListener('touchstart', e => { if (!proxy) return; hit(e.touches[0]); if (ray.intersectObject(proxy)[0]) e.preventDefault(); }, { passive: false });
for (const n of ['pointerup', 'pointercancel']) stage.addEventListener(n, () => { grab = null; stage.classList.remove('held'); });
box.querySelector('[data-kick]').addEventListener('click', () => { om.x += (Math.random() < .5 ? -1 : 1) * 5; om.z += (Math.random() < .5 ? -1 : 1) * 7; om.y += 3 * (Math.random() - .5); vel.y -= .5; });
keys.forEach((k, m) => k.addEventListener('click', () => { broken.has(m) ? broken.delete(m) : broken.add(m); k.setAttribute('aria-pressed', broken.has(m)); plan(); })); share.addEventListener('change', plan);

const jets = [], props = []; let on = false, last = 0, left = 0, told = 0;
const words = () => {
  const tilt = 2 * Math.acos(Math.min(1, Math.hypot(rot.w, rot.y))) * 57.3, n = broken.size;
  if (grab) return Math.max(...u.map(Math.abs)) > BIG * .97 ? 'Full power. You are stronger than it is.' : 'It feels that, and pushes back.';
  if (!n) return tilt > 4 ? 'Finding level again.' : 'Level. Seven thrusters, all well.';
  if (n > 3) return 'You have broken most of it.';
  if (share.checked) return broken.has(4) ? 'Nothing else points forward. Nobody can take over that job.' : broken.has(1) || broken.has(2) ? 'One sideways motor left. It can slide or turn, not both.' : tilt < 5 ? 'The others took over. It holds.' : 'The others are trying.';
  return tilt > 5 ? 'It leans. The others do not know that one is gone.' : 'It copes, for now. Push it and see.';
};
const draw = t => {
  if (!on) return; requestAnimationFrame(draw); left = Math.min(.06, left + (t - last) / 1000); const d = Math.min(.05, (t - last) / 1000); last = t; while (left >= .004) { step(.004); left -= .004; }
  hull.position.copy(pos).multiplyScalar(10); hull.quaternion.copy(rot);
  for (let m = 0; m < 7; m++) { const k = u[m] / BIG, j = jets[m], l = Math.abs(k); if (j) { j.visible = l > .02; j.scale.set(1, .4 + Math.sqrt(l) * 4.6, 1); j.quaternion.setFromUnitVectors(UP, a.copy(M[m].d).multiplyScalar(k > 0 ? -1 : 1)); } if (props[m]) props[m].rotation[AX[m]] += k * d * 34; keys[m].style.setProperty('--u', k.toFixed(3)); }
  r3.render(s, cam); if (t - told > 350) { told = t; const w = words(); if (say.textContent !== w) say.textContent = w; }
};
const UP = new T.Vector3(0, 1, 0), AX = NODE.map(n => ({ x: 'x', y: 'z', z: 'y' })[n[5]]);
const load = async () => {
  const res = await fetch('arati/model/arati.glb.gz'); if (!res.ok) throw Error(res.status); const raw = await res.arrayBuffer(), h = new Uint8Array(raw, 0, 2);
  const data = h[0] === 0x1f && h[1] === 0x8b ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : raw, root = (await new GLTFLoader().parseAsync(data, '')).scene;
  hull.add(root); root.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(root), z = bb.getSize(new T.Vector3()); proxy = new T.Mesh(new T.BoxGeometry(z.x, z.y, z.z), new T.MeshBasicMaterial({ visible: false })); bb.getCenter(proxy.position); hull.add(proxy);
  const jet = new T.ConeGeometry(.24, 1, 28, 1, true); jet.translate(0, .5, 0); jet.scale(1, -1, 1); jet.translate(0, 1, 0); const wet = new T.MeshBasicMaterial({ color: '#dff3f8', transparent: true, opacity: .78, side: T.DoubleSide, depthWrite: false });
  NODE.forEach((n, m) => { const o = root.getObjectByName(n); props[m] = o; const j = new T.Mesh(jet, wet); if (o) o.getWorldPosition(j.position); hull.add(j); jets[m] = j; });
  size(); box.classList.add('ready'); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; vel.y = -.3; om.z = 5; om.x = 2;
};
export const ready = load().then(() => { new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) { last = performance.now(); requestAnimationFrame(draw); } }, { rootMargin: '40px' }).observe(stage); });
window.__fight = { u, rot, pos, broken, share, plan, step, om, jets };
