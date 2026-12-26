// The cinquefoil knot, shared by the mesh and its ASCII twin so that switching between them
// keeps the pose. The curve and the way its tube is built follow TorusKnotGeometry in
// three.js, with p = 2 and q = 5.
export const clock = { time: 8 };
// Full, but slim enough that all five loops stay distinct.
export const TUBE = 0.3;

const TAU = Math.PI * 2;
type Vec = [number, number, number];
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unitOf = (a: Vec): Vec => {
  const n = Math.hypot(...a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};

const curve = (u: number): Vec => {
  const wave = 2.5 * u, out = (2 + Math.cos(wave)) * 0.5;
  return [out * Math.cos(u), out * Math.sin(u), Math.sin(wave) * 0.5];
};

// The knot at rest: its centre line, and the direction of each point around the tube.
// `shift` moves those points along by a fraction of a side.
export const centres = (steps: number) => Array.from({ length: steps }, (_, i) => curve((i / steps) * 2 * TAU));
export const spokes = (steps: number, sides: number, shift = 0) =>
  Array.from({ length: steps }, (_, i) => {
    const u = (i / steps) * 2 * TAU, a = curve(u), b = curve(u + 0.01);
    const along: Vec = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const side = cross(along, [a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
    const B = unitOf(side), N = unitOf(cross(side, along));
    return Array.from({ length: sides }, (_, j): Vec => {
      // The points wind twice around the tube on their way, like the strands of a rope.
      const v = ((j + shift) / sides + (2 * i) / steps) * TAU, c = -Math.cos(v), s = Math.sin(v);
      return [c * N[0] + s * B[0], c * N[1] + s * B[1], c * N[2] + s * B[2]];
    });
  });

// Packets squeeze through the tube: how far each point along it is into one, from a sharp
// front to a long tail, and how much the tube bulges there.
const PACKETS = 4;
export const packet = (along: number, time: number) => {
  const p = time * 0.13 - along * PACKETS;
  return p - Math.floor(p);
};
export const bulge = (along: number, time: number) => {
  const p = packet(along, time), d = Math.min(Math.abs(p - 0.14), 1.14 - p);
  return 0.9 + 0.21 * Math.exp(-((d / 0.11) ** 2));
};

// Turning, the knot is never more than 3.6 units tall, so this always shows all of it
// with a little room.
export const knotUnit = (width: number, height: number) => Math.min(height * 0.262, width * 0.26);

// Holding the knot. Dragging rolls it about its centre under the pointer, in screen space,
// so it always follows the hand; letting go leaves it coasting. Both modes share this.
export const grip = { held: false, age: 8, m: [1, 0, 0, 0, 1, 0, 0, 0, 1], vx: 0, vy: 0, dx: 0, dy: 0 };
const roll = (ax: number, ay: number) => {
  const m = grip.m, ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay);
  for (let c = 0; c < 3; c++) {
    const x = m[c], y = m[3 + c], z = m[6 + c];
    const x1 = x * ca - z * sa, z1 = z * ca + x * sa;
    m[c] = x1;
    m[3 + c] = y * cb - z1 * sb;
    m[6 + c] = z1 * cb + y * sb;
  }
  // Keep the turn a pure rotation as rounding errors build up.
  const a = unitOf([m[0], m[1], m[2]]), w = unitOf(cross(a, [m[3], m[4], m[5]])), b = cross(w, a);
  grip.m = [...a, ...b, ...w];
};
export const drag = (dx: number, dy: number, unit: number) => {
  const reach = unit * 1.55;
  grip.dx += dx / reach;
  grip.dy += dy / reach;
  roll(dx / reach, dy / reach);
};
// Call once a frame: measures the throw while held, coasts afterwards, and lets the
// knot's own motion fade out while it is in the hand.
let ease = 1;
export const coast = (dt: number) => {
  if (dt <= 0) return;
  ease += ((grip.held ? 0 : 1) - ease) * Math.min(1, dt * (grip.held ? 14 : 1.6));
  grip.age += dt * ease;
  if (grip.held) {
    const mix = Math.min(1, dt * 18);
    grip.vx += (grip.dx / dt - grip.vx) * mix;
    grip.vy += (grip.dy / dt - grip.vy) * mix;
    grip.dx = grip.dy = 0;
    return;
  }
  const slow = Math.exp(-dt * 1.9);
  grip.vx *= slow;
  grip.vy *= slow;
  if (Math.hypot(grip.vx, grip.vy) > 0.002) roll(grip.vx * dt, grip.vy * dt);
};

// One rigid turn of the whole knot: it spins about its own axis while the axis rocks,
// and it wanders slowly from side to side. Nothing is ever stretched.
export const view = (time: number, tiltX: number, tiltY: number, scroll: number, width: number, height: number) => {
  const unit = knotUnit(width, height);
  const room = Math.max(0, width - unit * 3.9) / 2;
  const spin = time * 0.14;
  const tilt = 0.4 + Math.sin(time * 0.31) * 0.3 + tiltY * 0.5 + scroll * 0.0008;
  const yaw = Math.sin(time * 0.23 + 1) * 0.3 + tiltX * 0.55;
  const cs = Math.cos(spin), ss = Math.sin(spin), ct = Math.cos(tilt), st = Math.sin(tilt), cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cx = width / 2 + room * (0.12 + 0.42 * Math.sin(time * 0.13 + 4.6)), mid = height * 0.5;
  const turn = ([x, y, z]: Vec): Vec => {
    const x1 = x * cs - y * ss, y1 = x * ss + y * cs;
    const y2 = y1 * ct - z * st, z2 = y1 * st + z * ct;
    const a = x1 * cy + z2 * sy, b = z2 * cy - x1 * sy, m = grip.m;
    return [m[0] * a + m[1] * y2 + m[2] * b, m[3] * a + m[4] * y2 + m[5] * b, m[6] * a + m[7] * y2 + m[8] * b];
  };
  // On screen, with distance in the same pixels and how much nearness enlarges things.
  const project = (p: Vec): [number, number, number, number] => {
    const [x, y, z] = turn(p), grow = 6.5 / (6.5 + z);
    return [cx + x * unit * grow, mid + y * unit * grow, z * unit, grow];
  };
  return { unit, turn, project };
};
