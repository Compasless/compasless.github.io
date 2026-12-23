// A small model of Arati's depth loop. It is tuned so that it does what we measured in the pool on 18 December 2026:
// velocity gain 2.0 buzzes at about 1.7 Hz, 1.0 holds. It is a teaching model, not the firmware.
class Dive {
  constructor() { this.z = 0; this.v = 0; this.u = 0; this.f = 0; this.q = new Array(5).fill(0); this.i = 0; this.goal = 0; this.push = 0; this.pitch = 0; this.w = 0; }
  step(kp, dt = .02) {           // 50 times a second; dt must stay .02 because the delay is counted in steps
    const want = Math.max(-.22, Math.min(.22, (this.goal - this.z) * 1.1)), e = want - this.v;
    this.i = Math.max(-.3, Math.min(.3, this.i + e * dt * .25 * Math.min(kp, 1)));
    const out = Math.max(-.55, Math.min(.55, kp * e + this.i + (Math.random() - .5) * .012));
    this.q.push(out); this.u = this.q.shift();                 // the reading and the motor take about a tenth of a second
    this.f += (this.u - this.f) * dt / .05;
    this.v += (this.f * 7.1 - this.v * .9 + this.push) * dt * .97; this.push *= .97;
    this.z = Math.max(0, this.z + this.v * dt); if (!this.z && this.v < 0) this.v = 0;
    this.w += (this.f * 9 - this.pitch * 26 - this.w * 3.2) * dt; this.pitch += this.w * dt;   // four thrusters off centre: heave leaks into pitch
    return this;
  }
}
if (typeof module !== 'undefined') module.exports = Dive;
