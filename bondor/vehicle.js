// The simulated vehicle behind the Bondor demo. Bondor itself is the real app; only this file stands in for the board.
(() => {
  const D = Math.PI / 180, wrap = a => ((a + 180) % 360 + 360) % 360 - 180, cap = (x, a) => Math.max(-a, Math.min(a, x)), d = new Dive();
  const P = { DEPTH_VEL_P: 1, ATC_ANG_RLL_P: 4.5, ATC_ANG_PIT_P: 4.5, ATC_RAT_RLL_P: .13, ATC_RAT_PIT_P: .12, ATC_RAT_YAW_P: .2, JS_GAIN_DEFAULT: .5, PILOT_SPEED: .6, PILOT_YAW_RATE: 60, PILOT_EXPO: .3, FS_GCS_ENABLE: 0, FRAME_CLASS: 4 };
  const s = { armed: true, mode: 2, yaw: 17, yr: 0, head: 17, surge: 0, surgeT: 0, roll: 0, x: 0, pack: 15.9, stick: null, t: 0, boot: 5000 };
  let rx = () => {}, st = () => {}, q = [];
  const ok = async () => {}, ack = (command, result = 0) => rx('COMMAND_ACK', { command, result, progress: 100, resultParam2: 0 });
  const say = (text, severity = 6) => rx('STATUSTEXT', { text, severity });
  const pv = k => { const n = Object.keys(P); rx('PARAM_VALUE', { paramId: k, paramValue: P[k], paramIndex: n.indexOf(k), paramCount: n.length, paramType: 9 }); };
  const move = (type, a = 0, b = 0) => {
    if (!s.armed) { say('Not armed', 4); return false; } s.mode = 23;
    if (type === 0) { s.surge = 1; s.surgeT = a || 3; } else if (type === 1) { s.surge = -1; s.surgeT = a || 3; } else if (type === 4) s.head += a; else if (type === 5) d.goal = Math.abs(a); else if (type === 6) { s.surge = 0; s.head = s.yaw; }
    return true;
  };
  window.arati = { s, d, P, say, move, param(k, v) { P[k] = v; pv(k); }, arm(on) { s.armed = on; if (!on) { d.goal = 0; s.surge = 0; } say(on ? 'Armed' : 'Disarmed'); } };
  window.bondor = {
    connect: async () => { link(); }, disconnect: async () => { st({ connected: false }); }, getStatus: async () => ({ connected: true, session: 1, kind: 'tcp', detail: 'simulated vehicle' }), getSettings: async () => ({}), setSettings: ok, listSerialPorts: async () => [],
    requestParamList: async () => { Object.keys(P).forEach(pv); }, requestParamRead: async k => { if (k in P) pv(k); }, requestParamReadIndex: async i => { const k = Object.keys(P)[i]; if (k) pv(k); },
    sendParamSet: async ({ id, value }) => { if (id in P) { P[id] = value; pv(id); say(id + ' set to ' + (+value).toFixed(2)); } },
    sendManualControl: async m => { s.stick = { ...m, t: performance.now() }; },
    sendCommandLong: async ({ command: c, params: p = [] }) => {
      if (c === 400) arati.arm(p[0] === 1); else if (c === 176) { s.mode = p[1]; if (s.mode === 9) d.goal = 0; if (s.mode === 2) d.goal = d.z; } else if (c === 31000) { if (!move(p[0], p[0] === 5 ? p[1] || .3 : p[1] || 90)) return ack(c, 2); } else if (c === 512) { rx('AUTOPILOT_VERSION', { middlewareSwVersion: 26 }); return; }
      ack(c);
    },
    onMessage: f => { rx = (name, fields) => f({ name, fields, ts: Date.now(), session: 1, sourceSystem: 1, sourceComponent: 1, id: 0 }); return ok; }, onStatus: f => { st = f; setTimeout(link, 60); return ok; }
  };
  const link = () => { st({ connected: true, session: 1, kind: 'tcp', detail: 'simulated vehicle' }); rx('AUTOPILOT_VERSION', { middlewareSwVersion: 26 }); Object.keys(P).forEach(pv); };
  let tick = 0;
  window.arati.step = () => {      // 50 Hz
    s.t += .02; s.boot += 20; tick++;
    const live = s.stick && performance.now() - s.stick.t < 400 ? s.stick : null;
    if (live && s.armed) { s.head += live.r / 1000 * P.PILOT_YAW_RATE * .02; d.goal = Math.max(0, Math.min(3, d.goal - (live.z - 500) / 500 * .3 * .02)); }
    if (s.armed) d.step(P.DEPTH_VEL_P); else { d.goal = 0; d.step(.4); }
    const e = wrap(s.head - s.yaw), want = s.armed ? cap(e * 1.4, 38) : 0; s.yr += (want - s.yr) * .02 / .28; s.yaw += s.yr * .02;
    s.surgeT = Math.max(0, s.surgeT - .02); const push = s.armed ? (live ? live.x / 1000 : s.surgeT > 0 ? s.surge : 0) : 0; s.x += (push - s.x) * .02 / .35;
    s.roll += ((s.x * 1.1 + s.yr * .05 + .5 * Math.sin(s.t * 1.7) + .3 * Math.sin(s.t * 2.9)) - s.roll) * .02 / .4;
    s.pack = Math.max(14.2, s.pack - .00002 * (1 + Math.abs(s.x) * 5));
    if (tick % 3) return;
    const h = d.f, pit = d.pitch / D * .55 + .3 * Math.sin(s.t * 1.3), a = s.armed ? 1 : 0, r = x => Math.round(x), idle = 280 * a, V = k => r(-(idle + 3300 * Math.max(0, h + .03) * a) * (h < -.08 ? -1 : 1) + a * 26 * Math.sin(s.t * 7 + k));
    rx('HEARTBEAT', { baseMode: s.armed ? 209 : 81, customMode: s.mode });
    rx('ATTITUDE', { timeBootMs: s.boot, roll: s.roll * D, pitch: pit * D, yaw: wrap(s.yaw) * D, rollspeed: 0, pitchspeed: 0, yawspeed: s.yr * D });
    rx('VFR_HUD', { alt: -d.z }); rx('SYS_STATUS', { onboardControlSensorsPresent: 0x8000, onboardControlSensorsEnabled: 0x8000, onboardControlSensorsHealth: 0x8000 });
    const load = a * (3 + Math.abs(s.x) * 7 + Math.abs(h) * 9); rx('BATTERY_STATUS', { id: 0, voltages: [r((s.pack - load * .02) * 1000)], currentBattery: r(load * 100) }); rx('BATTERY_STATUS', { id: 1, voltages: [12400], currentBattery: 90 });
    const rpm = [V(1), r(s.yr * 30), r(-s.yr * 30), V(2), r(1650 * s.x), V(3), V(4), 0];
    rx('ESC_STATUS', { index: 0, rpm: rpm.slice(0, 4), timeUsec: s.boot * 1000 }); rx('ESC_STATUS', { index: 4, rpm: rpm.slice(4), timeUsec: s.boot * 1000 });
    const n = (name, value) => rx('NAMED_VALUE_FLOAT', { name, value, timeBootMs: s.boot }); n('RPM_VALID', 127);
    if (tick % 15 === 0) { n('WTEMP', 26.4); n('LEAK', 0); n('KILL', 0); n('KILL_FAULT', 0); n('FRAME_ACT', 4); n('BARO_HEALT', 0); n('BARO_INIT', 1); n('BARO_P2P', .4); for (let k = 1; k < 8; k++) n('ESC_TEMP' + k, 31 + k % 3); }
    n('DEPTH_OUT', +(h * 100).toFixed(2)); n('DEPTH_CM', +(d.z * 100).toFixed(2)); n('DEPTH_CMD', +(d.goal * 100).toFixed(1));
  };
  if (!window.byhand) { let last = performance.now(), left = 0; setInterval(() => { const t = performance.now(); left = Math.min(.3, left + (t - last) / 1000); last = t; while (left >= .02) { arati.step(); left -= .02; } }, 40); }
})();
