// The bench on the Work page: the real SROT board, and its 195 real parts to pull off, throw and put back.
(() => {
  const box = document.querySelector('.bench'), data = {"k":14.0,"w":1505,"h":910,"parts":[[0,0,227,307,1339,489,"Ethernet socket"],[227,0,362,257,1030,228,"ESP32-S3. It flies the vehicle"],[589,0,243,229,675,274,"LoRa radio"],[832,0,165,172,878,787,"Memory card socket"],[996,0,179,166,112,601,"Power sensor socket"],[0,307,214,166,112,157,"Motor socket"],[214,307,214,166,112,386,"Motor socket"],[427,307,131,131,1036,514,"Ethernet chip"],[558,307,115,130,526,839,"USB-C, the second one"],[674,307,127,127,1265,763,"The buzzer"],[800,307,79,116,647,483,"Memory for the second chip"],[879,307,130,115,1416,214,"USB-C"],[1010,307,103,103,500,455,"RP2350. It talks to the motors"],[0,473,114,95,907,627,"More inputs and outputs"],[114,473,141,95,621,690,"Runs 16 servo outputs"],[255,473,73,89,1092,745,"CAN bus driver"],[328,473,96,78,1217,206,"Button"],[424,473,96,78,1217,311,"Button"],[520,473,96,78,743,816,"Button"],[616,473,96,78,657,816,"Button"],[712,473,58,78,759,626,"BNO085. A motion sensor"],[770,473,120,73,99,776,"Socket"],[890,473,61,61,346,643,"Coil of the power supply"],[951,473,27,57,381,790,"Diode"],[978,473,89,55,374,90,"Socket"],[1067,473,89,55,374,195,"Socket"],[0,568,75,55,511,195,"Socket"],[75,568,75,55,511,90,"Socket"],[150,568,75,55,442,309,"Socket"],[225,568,75,55,442,90,"Socket"],[300,568,103,55,511,309,"Socket"],[402,568,61,55,441,195,"Socket"],[463,568,145,55,851,315,"Socket"],[608,568,47,52,342,487,"Reads the voltages"],[655,568,16,52,346,660,"Debug pads"],[671,568,26,50,746,576,"Crystal. It keeps time"],[697,568,47,47,346,574,"Power supply chip"],[744,568,40,45,257,576,"Transistor"],[784,568,40,45,379,841,"Transistor"],[824,568,44,45,284,747,"Transistor"],[868,568,44,45,526,743,"Diode"],[912,568,45,44,1318,214,"Diode"],[957,568,45,44,520,627,"A chip"],[1003,568,45,44,859,475,"A chip"],[1048,568,44,41,286,690,"Transistor"],[0,623,360,40,276,318,"Servo pins"],[360,623,360,40,240,318,"Servo pins"],[721,623,23,40,437,759,"Diode"],[744,623,47,40,752,475,"The fast motion sensor"],[791,623,40,40,1289,312,"A chip"],[831,623,50,40,414,403,"Crystal. It keeps time"],[881,623,50,40,923,512,"Crystal. It keeps time"],[930,623,33,33,480,692,"A light"],[963,623,27,33,558,531,"Coil"],[991,623,23,33,346,699,"Capacitor"],[1014,623,50,29,257,634,"Fuse"],[1063,623,50,29,392,711,"Fuse"],[1113,623,16,28,411,482,"Resistor"],[1129,623,16,28,695,546,"Resistor"],[1146,623,16,28,695,565,"Resistor"],[1162,623,16,28,262,509,"Resistor"],[1178,623,16,28,262,539,"Resistor"],[0,664,16,28,443,730,"Resistor"],[16,664,16,28,1321,169,"Resistor"],[32,664,16,28,1321,260,"Resistor"],[49,664,16,28,1080,596,"Resistor"],[65,664,16,28,1167,562,"Resistor"],[81,664,16,28,1167,486,"Resistor"],[97,664,16,28,1167,466,"Resistor"],[114,664,16,28,1337,645,"Resistor"],[130,664,16,28,1386,321,"Resistor"],[146,664,16,28,1386,303,"Resistor"],[162,664,16,28,1389,343,"Resistor"],[179,664,16,28,802,561,"Resistor"],[195,664,16,28,724,433,"Resistor"],[211,664,16,28,1011,723,"Resistor"],[227,664,16,28,1011,705,"Resistor"],[244,664,16,28,1011,687,"Resistor"],[260,664,16,28,1011,669,"Resistor"],[276,664,16,28,1011,651,"Resistor"],[292,664,16,28,1091,796,"Resistor"],[309,664,16,28,566,113,"Resistor"],[325,664,16,28,566,132,"Resistor"],[341,664,16,28,575,768,"Resistor"],[357,664,16,28,1128,486,"Resistor"],[374,664,16,28,1128,561,"Resistor"],[390,664,16,28,1128,543,"Resistor"],[406,664,16,28,1128,524,"Resistor"],[422,664,16,28,1128,505,"Resistor"],[438,664,16,28,828,636,"Resistor"],[455,664,16,28,828,654,"Resistor"],[471,664,16,28,1014,783,"Resistor"],[487,664,16,28,1014,807,"Resistor"],[503,664,50,27,1334,322,"Capacitor"],[553,664,16,27,1080,659,"Noise filter"],[569,664,16,27,461,385,"Capacitor"],[585,664,16,27,688,409,"Capacitor"],[601,664,16,27,1045,646,"Capacitor"],[617,664,16,27,1167,524,"Capacitor"],[634,664,16,27,1167,505,"Capacitor"],[650,664,16,27,1167,543,"Capacitor"],[666,664,16,27,1289,278,"Capacitor"],[682,664,16,27,904,691,"Capacitor"],[698,664,16,27,767,442,"Capacitor"],[714,664,16,27,782,670,"Capacitor"],[730,664,16,27,799,511,"Capacitor"],[746,664,16,27,799,527,"Capacitor"],[762,664,16,27,1291,348,"Capacitor"],[778,664,16,27,835,674,"Capacitor"],[795,664,16,27,740,675,"Capacitor"],[811,664,16,27,835,692,"Capacitor"],[827,664,16,27,648,409,"Capacitor"],[843,664,16,27,859,559,"Capacitor"],[859,664,16,27,859,510,"Capacitor"],[875,664,16,27,933,474,"Capacitor"],[891,664,16,27,923,552,"Capacitor"],[907,664,16,27,1028,430,"Capacitor"],[923,664,16,27,992,430,"Capacitor"],[939,664,16,27,1083,676,"Capacitor"],[956,664,16,27,859,440,"Capacitor"],[972,664,16,27,1128,466,"Capacitor"],[988,664,16,27,1063,430,"Capacitor"],[1004,664,16,27,1168,439,"Capacitor"],[1020,664,16,27,379,749,"Capacitor"],[1036,664,12,19,428,455,"Capacitor"],[1048,664,12,19,428,437,"Capacitor"],[1060,664,12,19,678,431,"Capacitor"],[1072,664,28,16,862,215,"Resistor"],[1099,664,28,16,551,633,"Resistor"],[1127,664,28,16,618,415,"Resistor"],[1154,664,28,16,825,522,"Resistor"],[0,691,28,16,821,416,"Resistor"],[28,691,28,16,803,416,"Resistor"],[55,691,28,16,575,424,"Resistor"],[83,691,28,16,604,553,"Resistor"],[110,691,28,16,626,553,"Resistor"],[138,691,28,16,1277,190,"Resistor"],[165,691,28,16,1277,239,"Resistor"],[193,691,28,16,1176,389,"Resistor"],[221,691,28,16,1099,622,"Resistor"],[248,691,28,16,1133,596,"Resistor"],[276,691,28,16,1151,596,"Resistor"],[303,691,28,16,591,414,"Resistor"],[331,691,28,16,425,511,"Resistor"],[359,691,28,16,157,795,"Resistor"],[386,691,28,16,157,756,"Resistor"],[414,691,28,16,776,414,"Resistor"],[441,691,28,16,838,588,"Resistor"],[469,691,28,16,341,841,"Resistor"],[496,691,28,16,507,682,"Resistor"],[524,691,28,16,761,413,"Resistor"],[552,691,28,16,480,743,"Resistor"],[579,691,28,16,954,514,"Resistor"],[607,691,28,16,247,690,"Resistor"],[634,691,28,16,247,747,"Resistor"],[662,691,27,16,344,526,"Capacitor"],[689,691,27,16,395,515,"Capacitor"],[716,691,27,16,725,543,"Capacitor"],[744,691,27,16,368,529,"Capacitor"],[771,691,27,16,535,679,"Capacitor"],[798,691,27,16,1163,746,"Capacitor"],[825,691,27,16,1013,617,"Capacitor"],[853,691,27,16,1079,621,"Capacitor"],[880,691,27,16,862,173,"Capacitor"],[907,691,27,16,828,173,"Capacitor"],[934,691,27,16,828,215,"Capacitor"],[962,691,27,16,696,735,"Capacitor"],[989,691,27,16,723,475,"Capacitor"],[1016,691,27,16,763,543,"Capacitor"],[1043,691,27,16,701,607,"Capacitor"],[1071,691,27,16,701,647,"Capacitor"],[1098,691,27,16,1189,763,"Capacitor"],[1125,691,27,16,1148,799,"Capacitor"],[1152,691,27,16,1032,615,"Capacitor"],[0,707,27,16,1053,619,"Capacitor"],[27,707,27,16,397,357,"Capacitor"],[54,707,27,16,402,450,"Capacitor"],[82,707,27,16,308,553,"Capacitor"],[109,707,19,12,540,385,"Capacitor"],[128,707,19,12,493,385,"Capacitor"],[147,707,19,12,463,525,"Capacitor"],[166,707,19,12,495,525,"Capacitor"],[184,707,19,12,509,525,"Capacitor"],[203,707,19,12,570,455,"Capacitor"],[222,707,19,12,517,385,"Capacitor"],[241,707,19,12,477,525,"Capacitor"],[260,707,19,12,570,479,"Capacitor"],[279,707,19,12,528,550,"Capacitor"],[297,707,19,12,572,501,"Capacitor"],[316,707,19,12,472,567,"Capacitor"],[335,707,19,12,194,731,"Resistor"],[354,707,19,12,194,768,"Resistor"],[373,707,19,12,194,809,"Resistor"],[392,707,19,12,194,846,"Resistor"],[411,707,19,12,500,567,"Resistor"]]};
  if (!box) return;
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), still = box.querySelector('img'), btn = box.querySelector('button'), num = box.querySelector('output'), say = box.querySelector('.said'), floorEl = box.querySelector('.layers');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, M = window.Matter, HOME = 0, LOOSE = 1, FLY = 2, N = data.parts.length, UP = Math.PI / 2;
  const tray = new Image(), parts = data.parts.map(([x, y, w, h, cx, cy, name], i) => ({ i, x, y, w, h, cx, cy, name, at: HOME, px: 0, py: 0, a: 0, body: null }));
  const first = p => p.name.split('. ')[0], buzzer = parts.find(p => p.name === 'The buzzer');
  let W, H, k, bx, by, floor, q, shake = 0, held = null, seen = true, going = 0, last = 0, lag = 0, walls = [], started = false, words = '';
  const eng = M.Engine.create({ enableSleeping: true, positionIterations: 5, velocityIterations: 4 }); eng.gravity.y = 1.15;

  const homeX = p => bx + p.cx * k, homeY = p => by + p.cy * k;
  function size() {
    const r = box.getBoundingClientRect(), wide = r.width > 800, w = r.width, h = floorEl.getBoundingClientRect().top - r.top; if (W === w && H === h) return;
    W = w; H = h; q = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * q); cv.height = Math.round(H * q); cv.style.height = H + 'px';
    const s = still.getBoundingClientRect(); k = s.width / data.w; bx = s.left - r.left; by = s.top - r.top; floor = H;
    for (const p of parts) { drop(p); if (p.at !== HOME) { p.at = HOME; } }
    M.Composite.remove(eng.world, walls); const T = 200, o = { isStatic: true, friction: .8 };
    walls = [M.Bodies.rectangle(W / 2, floor + T / 2, W * 3, T, o), M.Bodies.rectangle(-T / 2, H / 2, T, H * 6, o), M.Bodies.rectangle(W + T / 2, H / 2, T, H * 6, o)]; M.Composite.add(eng.world, walls);
    if (started) tell(); draw();
  }
  const drop = p => { if (p.body) { M.Composite.remove(eng.world, p.body); p.body = null; } };
  function free(p, vx = 0, vy = 0, spin = 0) {   // off the board, into the physics
    if (p.at === LOOSE) return; const x = p.at === HOME ? homeX(p) : p.px, y = p.at === HOME ? homeY(p) : p.py; p.at = LOOSE;
    const w = Math.max(3, p.w * k * .94), h = Math.max(3, p.h * k * .94);
    p.body = M.Bodies.rectangle(x, y, w, h, { angle: UP + (p.a || 0), friction: .5, frictionAir: .008, restitution: .32, density: .002, sleepThreshold: 40 });
    M.Body.setVelocity(p.body, { x: vx, y: vy }); M.Body.setAngularVelocity(p.body, spin); M.Composite.add(eng.world, p.body); p.a = 0;
  }
  function home(p, wait = 0, long = 480) {   // back to its own place, by itself
    if (p.at === HOME) return; const x = p.body ? p.body.position.x : p.px, y = p.body ? p.body.position.y : p.py, a = p.body ? p.body.angle - UP : p.a; drop(p);
    p.at = FLY; p.from = [x, y, Math.atan2(Math.sin(a), Math.cos(a))]; p.t = -wait; p.long = long; p.px = x; p.py = y; p.a = p.from[2];
  }
  const count = () => parts.reduce((s, p) => s + (p.at === HOME), 0);
  function tell(text) {
    const c = count(); num.textContent = c + ' / ' + N; if (text) words = text; say.textContent = words;
    const down = c < N / 2; btn.textContent = c === N || !down && c > N - 6 ? 'Knock it all off' : 'Put it all back';
  }
  function step(dt) {
    let act = false; lag = Math.min(50, lag + dt); while (lag >= 16.6) { M.Engine.update(eng, 16.6); lag -= 16.6; }
    let landed = 0;
    for (const p of parts) {
      if (p.at === FLY) {
        act = true; p.t += dt; if (p.t < 0) continue; const u = Math.min(1, p.t / p.long), e = 1 - (1 - u) ** 3, [x, y, a] = p.from, X = homeX(p), Y = homeY(p);
        p.px = x + (X - x) * e; p.py = y + (Y - y) * e - Math.sin(u * Math.PI) * Math.min(90, Math.abs(X - x) * .16); p.a = a * (1 - e);
        if (u === 1) { p.at = HOME; p.a = 0; landed++; }
      } else if (p.at === LOOSE) {
        const b = p.body; if (!b.isSleeping) act = true;
        if (b.position.y > floor + 60 || b.position.x < -60 || b.position.x > W + 60) home(p);   // thrown through a wall: it comes back
      }
    }
    if (landed) { tell(); if (count() === N && after) { const f = after; after = null; f(); } }
    if (shake > 0) { shake -= dt; act = true; }
    return act || held;
  }
  let after = null;
  function one(p, x, y, a, lift) {
    const w = p.w * k, h = p.h * k; g.translate(x, y); g.rotate(a);
    if (lift) { g.fillStyle = 'rgba(0,0,0,.45)'; const c = Math.cos(-a), s = Math.sin(-a), d = 7; g.fillRect(-w / 2 + (c * d - s * d), -h / 2 + (s * d + c * d), w, h); }
    g.drawImage(tray, p.x, p.y, p.w, p.h, -w / 2, -h / 2, w, h); g.rotate(-a); g.translate(-x, -y);
  }
  function draw() {
    if (!started) return; g.setTransform(q, 0, 0, q, 0, 0); g.clearRect(0, 0, W, H);
    const j = shake > 0 ? Math.sin(shake * .09) * shake / 60 : 0; g.save(); g.translate(j, -j * .6); g.drawImage(still, bx, by, data.w * k, data.h * k);
    for (const p of parts) if (p.at === HOME) one(p, homeX(p), homeY(p), UP);
    g.restore();
    if (held) { const p = held.p; g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(homeX(p) - p.h * k / 2 - 3, homeY(p) - p.w * k / 2 - 3, p.h * k + 6, p.w * k + 6); }
    for (const p of parts) if (p.at === LOOSE && (!held || held.p !== p)) one(p, p.body.position.x, p.body.position.y, p.body.angle);
    for (const p of parts) if (p.at === FLY) one(p, p.px, p.py, UP + p.a, p.t > 0);
    if (held) one(held.p, held.p.body.position.x, held.p.body.position.y, held.p.body.angle, true);
  }
  function loop(t) {
    const dt = last ? Math.min(50, t - last) : 16; last = t; const act = step(dt); draw();
    if (act && seen) going = requestAnimationFrame(loop); else { going = 0; last = 0; }
  }
  const wake = () => { if (!going && seen) going = requestAnimationFrame(loop); };

  // pull, throw, or just tap: a tap takes a part off, and sends a loose one home
  function under(x, y, slack) {
    let best = null, d = 1e9;
    for (const loose of [1, 0]) {
      for (const p of parts) {
        if ((p.at === LOOSE) !== !!loose || p.at === FLY) continue; const X = loose ? p.body.position.x : homeX(p), Y = loose ? p.body.position.y : homeY(p), a = loose ? p.body.angle : UP, c = Math.cos(-a), s = Math.sin(-a), dx = x - X, dy = y - Y;
        const u = Math.max(0, Math.abs(dx * c - dy * s) - p.w * k / 2), v = Math.max(0, Math.abs(dx * s + dy * c) - p.h * k / 2), e = Math.hypot(u, v) + Math.min(p.w, p.h) * k * .01; if (e < slack && e < d) { d = e; best = p; }
      }
      if (best) return best;
    }
    return null;
  }
  const spot = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cv.addEventListener('pointerdown', e => {
    if (!started || e.button || held) return; const m = spot(e), p = under(m.x, m.y, e.pointerType === 'touch' ? 14 : 6); if (!p) return;
    const was = p.at; free(p); const b = p.body; M.Sleeping.set(b, false); const dx = m.x - b.position.x, dy = m.y - b.position.y;
    b.collisionFilter.mask = 0; const c = M.Constraint.create({ pointA: { ...m }, bodyB: b, pointB: { x: dx, y: dy }, stiffness: .18, damping: .12, length: 0 }); M.Composite.add(eng.world, c);
    held = { p, c, was, m, x0: m.x, y0: m.y, id: e.pointerId, moved: false }; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; tell(p.name + '.'); wake();
  });
  cv.addEventListener('pointermove', e => {
    const m = spot(e); if (!held) { if (e.pointerType === 'mouse' && started) { const p = under(m.x, m.y, 6); cv.style.cursor = p ? 'grab' : ''; if (p && !going) say.textContent = p.name + '.'; else if (!p) say.textContent = words; } return; }
    if (e.pointerId !== held.id) return; held.c.pointA.x = m.x; held.c.pointA.y = m.y; if (Math.hypot(m.x - held.x0, m.y - held.y0) > 5) held.moved = true; wake();
  });
  const letGo = e => {
    if (!held || e.pointerId !== held.id) return; const { p, c, was, moved } = held, b = p.body; M.Composite.remove(eng.world, c); b.collisionFilter.mask = 0xFFFFFFFF; held = null; cv.style.cursor = '';
    const near = Math.hypot(b.position.x - homeX(p), b.position.y - homeY(p)) < Math.max(22, Math.min(p.w, p.h) * k * .6);
    if (!moved ? was === LOOSE : near) { after = thanks; home(p, 0, 260); }
    else if (!moved) { M.Body.setVelocity(b, { x: (Math.random() - .5) * 7, y: -7 }); M.Body.setAngularVelocity(b, (Math.random() - .5) * .3); }
    else { const v = b.velocity, s = Math.hypot(v.x, v.y); if (s > 34) M.Body.setVelocity(b, { x: v.x / s * 34, y: v.y / s * 34 }); }
    wake();
  };
  cv.addEventListener('pointerup', letGo); cv.addEventListener('pointercancel', letGo);
  const thanks = () => tell('All in. Thank you.');
  btn.addEventListener('click', () => {
    if (!started) return; const off = btn.textContent.startsWith('Knock'); after = null;
    if (off) {
      const X = bx + data.w * k * .5, Y = by + data.h * k * .9; shake = 420;
      for (const p of parts) if (p.at !== LOOSE) { const dx = homeX(p) - X, dy = homeY(p) - Y, d = Math.hypot(dx, dy) || 1, f = 5 + Math.random() * 7; free(p, dx / d * f + (Math.random() - .5) * 3, dy / d * f - 3, (Math.random() - .5) * .35); }
      tell(`${N} parts to put back. We can wait.`);
    } else { const away = parts.filter(p => p.at === LOOSE).sort((a, b) => b.w * b.h - a.w * a.h); away.forEach((p, i) => home(p, i * Math.min(12, 2200 / away.length), 620)); tell('Watch.'); after = () => tell('Good as new.'); }
    wake();
  });

  function start() {
    started = true; size(); box.classList.add('on'); if (calm) { tell('Every part is in.'); draw(); return; }
    // the parts fly in, then one of them does not stay
    const far = Math.max(W, H);
    parts.forEach((p, i) => { const a = Math.random() * Math.PI * 2; p.at = FLY; p.px = homeX(p) + Math.cos(a) * far * .8; p.py = homeY(p) - Math.abs(Math.sin(a)) * far * .8 - 80; p.a = (Math.random() - .5) * 5; p.from = [p.px, p.py, p.a]; p.long = 820; p.t = -(200 + i * 8.5 * (i < 40 ? 1.6 : 1)); });
    after = () => setTimeout(() => { if (count() < N) return; free(buzzer, -3.2, -8.5, -.12); tell('The buzzer fell off. Can you put it back?'); wake(); }, 650);
    tell('Building.'); wake();
  }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(cv);
  addEventListener('resize', () => { if (started) { size(); wake(); } });
  tray.src = cv.dataset.src; Promise.all([tray.decode(), still.decode(), document.fonts ? document.fonts.ready : 0]).then(start, () => {});
})();
