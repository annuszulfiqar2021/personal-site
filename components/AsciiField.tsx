"use client";

import { useEffect, useRef } from "react";
import { keywords, type Area, type Keyword } from "@/content/site";
import { bulge, centres, clock, coast, drag, grip, knotUnit, TUBE, view } from "./knot";

// The mesh's twin for agent mode: the same knot in the same pose, shaded with ASCII
// characters. Runs of them lock into a keyword, hold it, then scramble into the next one.
const STEPS = 900;
const SIDES = 26;
const CENTRES = centres(STEPS);
const LANES = 14;
// Light characters first, dense ones last.
const RAMP = ".`,:;~-=+<i!*?/ozx%XYUQ0#8&WM@$";
const NOISE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*+-/<>=!?[]{}";
const FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const INK = "228 232 240";
const BLUE = "120 180 255";

const fract = (n: number) => n - Math.floor(n);
const noise = (n: number) => fract(Math.sin(n * 127.1) * 43758.5453);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// The half of the tube that faces the eye, as angles across it.
const across = Array.from({ length: SIDES }, (_, j) => {
  const angle = ((j + 0.5) / SIDES) * Math.PI;
  return [Math.cos(angle), Math.sin(angle)];
});

// Lanes wind around the tube, each carrying packets at its own speed.
const lanes = Array.from({ length: LANES }, (_, i) => ({
  offset: noise(i + 100),
  speed: 0.2 + noise(i + 200) * 0.24,
  weight: 0.35 + noise(i + 300) * 0.65,
}));

type Run = { text: string; col: number };

// A word owns a stretch of one row. Each cell shows the old letter until `start`,
// random letters until `lock`, and the new letter from then on.
// It is anchored to a point on the knot: a step `along` it and a side `around` it.
type Word = {
  keyword: Keyword | null;
  row: number;
  center: number;
  along: number;
  around: number;
  stray: number;
  from: Run;
  to: Run;
  start: Float32Array;
  lock: Float32Array;
  left: number;
  until: number;
  turns: number;
};

const EMPTY: Run = { text: "", col: 0 };
const letterAt = (run: Run, col: number) => run.text[col - run.col] ?? "";

export default function AsciiField({ area }: { area: Area | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const chosen = useRef(area);
  const refresh = useRef(() => {});

  useEffect(() => {
    chosen.current = area;
    refresh.current();
  }, [area]);

  useEffect(() => {
    const canvas = ref.current!;
    const stage = canvas.parentElement!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0, height = 0, cols = 0, rows = 0, cw = 9, ch = 15;
    let grid = new Float32Array(0), near = new Float32Array(0), surface = new Int32Array(0);
    let blocked: number[][] = [];
    let words: Word[] = [];
    let queue: Keyword[] = [];
    let frame = 0, visible = false, last = 0, time = clock.time;
    const pointer = { x: -999, y: -999, near: 0, over: false, tiltX: 0, tiltY: 0, toX: 0, toY: 0 };

    // The centre line of the knot on screen, its distance, thickness and direction.
    const line = { x: new Float32Array(STEPS), y: new Float32Array(STEPS), z: new Float32Array(STEPS), r: new Float32Array(STEPS), t: new Float32Array(STEPS * 3) };
    let tubeSize = 40;
    const look = () => {
      const { x, y, z, r, t } = line;
      const { unit, project } = view(grip.age, pointer.tiltX, pointer.tiltY, scrollY, width, height);
      tubeSize = TUBE * unit;
      for (let i = 0; i < STEPS; i++) {
        const p = project(CENTRES[i]);
        x[i] = p[0]; y[i] = p[1]; z[i] = p[2]; r[i] = tubeSize * bulge(i / STEPS, time) * p[3];
      }
      for (let i = 0; i < STEPS; i++) {
        const a = (i + STEPS - 1) % STEPS, b = (i + 1) % STEPS;
        const dx = x[b] - x[a], dy = y[b] - y[a], dz = z[b] - z[a], n = Math.hypot(dx, dy, dz) || 1;
        t[i * 3] = dx / n; t[i * 3 + 1] = dy / n; t[i * 3 + 2] = dz / n;
      }
    };

    // Which way the tube's surface faces at a step and side: right, down and away.
    const normal = (i: number, j: number) => {
      const a = line.t[i * 3], b = line.t[i * 3 + 1], c = line.t[i * 3 + 2];
      const l = Math.max(0.05, Math.hypot(a, b)), [ca, sa] = across[j];
      return [(-b * ca + a * c * sa) / l, (a * ca + b * c * sa) / l, -l * sa];
    };
    const project = (i: number, j: number) => {
      const [nx, ny, nz] = normal(i, j), r = line.r[i];
      return [line.x[i] + nx * r, line.y[i] + ny * r, line.z[i] + nz * r];
    };

    // Find which bit of the knot each letter cell shows, then light it.
    const gather = () => {
      look();
      near.fill(1e9);
      surface.fill(-1);
      for (let i = 0; i < STEPS; i++) {
        for (let j = 0; j < SIDES; j++) {
          const [px, py, far] = project(i, j);
          const c = Math.floor(px / cw), r = Math.floor(py / ch);
          if (c < 0 || r < 0 || c >= cols || r >= rows) continue;
          const id = r * cols + c;
          if (far < near[id]) { near[id] = far; surface[id] = i * SIDES + j; }
        }
      }
      for (let id = 0; id < grid.length; id++) {
        const at = surface[id];
        if (at < 0) { grid[id] = 0; continue; }
        const i = Math.floor(at / SIDES), j = at % SIDES;
        const [nx, ny, nz] = normal(i, j);
        const lit = Math.max(0, -0.2 * nx - 0.36 * ny - 0.91 * nz);
        const along = i / STEPS;
        const lane = lanes[Math.floor(fract(j / SIDES / 2 + along * 6) * LANES)];
        // Nine packets per lane, each a bright head with a fading tail.
        const packet = Math.exp(-fract(time * lane.speed + lane.offset - along * 9) * 7);
        const haze = clamp(0.88 - (near[id] / height) * 1.3, 0.22, 1.6);
        // A strand passing in front throws a shadow on the one behind it.
        const shade = [id - 1, id + 1, id - cols, id + cols].some((n) => near[id] - (near[n] ?? 1e9) > tubeSize * 1.1) ? 0.08 : 1;
        grid[id] = (0.05 + 1.9 * lit ** 3.4 + packet * 0.7 * lane.weight * lit) * haze * shade;
      }
    };

    const nextKeyword = (fits: (k: Keyword) => boolean) => {
      const only = chosen.current;
      const free = (k: Keyword) =>
        (!only || k.areas.includes(only)) && !words.some((w) => w.keyword?.text === k.text) && fits(k);
      let at = queue.findIndex(free);
      if (at < 0) {
        queue = keywords.map((k) => ({ k, o: Math.random() })).sort((a, b) => a.o - b.o).map(({ k }) => k);
        at = queue.findIndex(free);
      }
      return at < 0 ? null : queue.splice(at, 1)[0];
    };

    // Words only form on the knot, clear of the heading, the switch and each other.
    const open = (row: number, col: number, n: number, self: Word | null) => {
      if (col < 1 || col + n > cols - 1 || row < 1 || row > rows - 2) return false;
      if (blocked.some(([l, t, r, b]) => (col + n) * cw > l && col * cw < r && (row + 1) * ch > t && row * ch < b)) return false;
      for (const w of words) {
        if (w === self || Math.abs(w.row - row) > 1) continue;
        if (col < w.left + w.lock.length + 3 && col + n + 3 > w.left) return false;
      }
      return true;
    };
    const room = (row: number, col: number, n: number, self: Word | null) => {
      if (!open(row, col, n, self)) return 0;
      let filled = 0;
      for (let c = col; c < col + n; c++) if (surface[row * cols + c] >= 0) filled++;
      return filled / n;
    };

    const scramble = (w: Word, keyword: Keyword | null, col: number, quick = false) => {
      const text = keyword?.text.toUpperCase() ?? "";
      w.from = w.to;
      w.to = { text, col };
      w.keyword = keyword;
      const runs = [w.from, w.to].filter((r) => r.text);
      w.left = Math.min(...runs.map((r) => r.col));
      const n = Math.max(...runs.map((r) => r.col + r.text.length)) - w.left;
      w.start = new Float32Array(n);
      w.lock = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        w.start[i] = time + Math.random() * (quick ? 0.15 : 0.5);
        w.lock[i] = w.start[i] + (quick ? 0.25 : 0.45) + Math.random() * (quick ? 0.5 : 1.1);
      }
      w.until = time + (text ? 4.5 + Math.random() * 3.5 : 0.9);
    };

    const place = (w: Word) => {
      let best = 0.62, spot: { row: number; col: number; k: Keyword } | null = null;
      const k = nextKeyword(() => true);
      if (!k) return false;
      for (let i = 0; i < 160; i++) {
        const row = Math.floor(Math.random() * rows), col = Math.floor(Math.random() * (cols - k.text.length));
        const score = room(row, col, k.text.length, w);
        if (score <= best) continue;
        best = score;
        spot = { row, col, k };
        if (score === 1) break;
      }
      if (!spot) { queue.push(k); return false; }
      w.row = spot.row;
      w.center = spot.col + spot.k.text.length / 2;
      const at = surface[w.row * cols + Math.floor(w.center)];
      if (at < 0) { queue.push(k); return false; }
      w.along = Math.floor(at / SIDES);
      w.around = at % SIDES;
      w.stray = 0;
      w.turns = 1 + Math.floor(Math.random() * 3);
      w.from = w.to = EMPTY;
      scramble(w, spot.k, spot.col, !still);
      return true;
    };

    const morph = (w: Word, quick = false) => {
      const colFor = (k: Keyword) => Math.round(w.center - k.text.length / 2);
      const k = nextKeyword((k) => room(w.row, colFor(k), k.text.length, w) > 0.7);
      if (k) scramble(w, k, colFor(k), quick);
      else scramble(w, null, 0, quick);
    };

    // Words ride the surface wherever the knot carries them.
    const spot = (w: Word) => project(w.along, w.around);
    const carry = (dt: number) => {
      const riding = words.filter((w) => w.lock.length && w.row >= 0);
      // A few rounds, so a word can follow into the space its neighbour just left.
      for (let round = 0, moved = true; moved && round < 6; round++) {
        moved = false;
        for (const w of riding) {
          const [px, py] = spot(w);
          const dc = Math.round(px / cw - w.center), dr = Math.round(py / ch - 0.5 - w.row);
          const sc = Math.sign(dc), sr = Math.sign(dr);
          const go = [[dr, dc], [sr, sc], [0, sc], [sr, 0]].find(([a, b]) => (a || b) && open(w.row + a, w.left + b, w.lock.length, w));
          if (go) {
            const [a, b] = go;
            moved = true;
            w.row += a;
            w.left += b;
            w.center += b;
            w.from = { ...w.from, col: w.from.col + b };
            w.to = { ...w.to, col: w.to.col + b };
          }
        }
      }
      // Let go of a word once it stays off its spot, or its spot turns out of sight.
      for (const w of riding) {
        const [px, py, far] = spot(w);
        const id = clamp(Math.floor(py / ch), 0, rows - 1) * cols + clamp(Math.floor(px / cw), 0, cols - 1);
        const lost = Math.abs(px / cw - w.center) > 6 || Math.abs(py / ch - 0.5 - w.row) > 2.5
          || far > near[id] + tubeSize * 0.8 || (w.to.text && room(w.row, w.to.col, w.to.text.length, w) < 0.42);
        w.stray = lost ? w.stray + dt : 0;
        if (w.stray > 0.45 && w.keyword && time > w.lock[0]) scramble(w, null, 0, true);
      }
    };

    const advance = () => {
      const target = clamp(Math.round((cols * rows) / 700), 2, 5);
      if (words.length < target) {
        const w: Word = { keyword: null, row: -9, center: 0, along: 0, around: 0, stray: 0, from: EMPTY, to: EMPTY, start: new Float32Array(0), lock: new Float32Array(0), left: -99, until: 0, turns: 0 };
        if (place(w)) {
          if (words.length < target / 2) w.until -= Math.random() * 4;
          words.push(w);
        }
      }
      for (const w of words) {
        if (time < w.until) continue;
        if (!w.keyword) { if (!place(w)) w.until = time + 0.4; }
        else if (--w.turns > 0) morph(w);
        else scramble(w, null, 0);
      }
    };

    const paint = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const size = Math.round(ch * 0.86 * 10) / 10;
      const plain = `500 ${size}px ${FONT}`, strong = `700 ${size}px ${FONT}`;
      const owner = new Map<number, Word>();
      for (const w of words) for (let i = 0; i < w.lock.length; i++) owner.set(w.row * cols + w.left + i, w);

      ctx.font = plain;
      const heavy: [string, number, number, string][] = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const id = r * cols + c;
          const px = (c + 0.5) * cw, py = (r + 0.5) * ch;
          const dx = px - pointer.x, dy = py - pointer.y;
          const glow = Math.exp(-(dx * dx + dy * dy) / 6000) * pointer.near;
          const v = 1 - Math.exp(-grid[id] * (1 + glow) * 0.95);
          const rate = 0.7 + noise(id) * 2.6 + (glow > 0.3 ? 9 : 0);
          const roll = noise(id * 0.71 + Math.floor(time * rate + noise(id + 9) * 50) * 0.37);
          let char = RAMP[clamp(Math.floor((v * 1.2 + (roll - 0.5) * 0.22) * RAMP.length), 0, RAMP.length - 1)];
          let alpha = v < 0.03 ? 0.09 : 0.2 + 0.8 * v ** 1.2;
          let color = glow > 0.22 || (v > 0.2 && noise(id + 7) > 0.96) ? BLUE : INK;

          const w = owner.get(id);
          if (w) {
            const i = c - w.left;
            // The cursor shakes letters loose; they lock again once it has passed.
            const shaken = glow > 0.3 + noise(id + Math.floor(time * 5)) * 0.62;
            const running = (time >= w.start[i] && time < w.lock[i]) || (shaken && letterAt(w.to, c).trim() !== "");
            const letter = time < w.start[i] ? letterAt(w.from, c) : letterAt(w.to, c);
            if (running) {
              char = NOISE[Math.floor(noise(id + Math.floor(time * 22) * 1.7) * NOISE.length)];
              alpha = 0.85;
              color = BLUE;
            } else if (letter) {
              // A fresh letter lands blue and settles to white.
              const fresh = time >= w.lock[i] ? Math.exp(-(time - w.lock[i]) * 2.4) : 0;
              char = letter === " " ? "" : letter;
              alpha = 1;
              color = chosen.current || fresh > 0.35 || glow > 0.16 ? BLUE : "255 255 255";
            }
            if (running || letter) {
              if (char) heavy.push([char, px, py, `rgb(${color} / ${alpha})`]);
              continue;
            }
          }
          // Letters right beside a word step back so it can be read.
          if (alpha && [id - 1, id + 1, id - cols, id + cols].some((n) => {
            const near = owner.get(n);
            return near && letterAt(near.to, (n % cols)) && time > near.lock[(n % cols) - near.left];
          })) alpha = Math.min(alpha * 0.5, 0.3);
          if (alpha < 0.03) continue;
          ctx.fillStyle = `rgb(${color} / ${alpha.toFixed(2)})`;
          ctx.fillText(char, px, py);
        }
      }
      ctx.font = strong;
      for (const [char, x, y, style] of heavy) {
        ctx.fillStyle = style;
        ctx.fillText(char, x, y);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;
      clock.time = time;
      coast(dt);
      const ease = 1 - Math.exp(-dt * 4);
      pointer.tiltX += (pointer.toX - pointer.tiltX) * ease;
      pointer.tiltY += (pointer.toY - pointer.tiltY) * ease;
      pointer.near += ((pointer.over ? 1 : 0) - pointer.near) * ease;
      gather();
      carry(dt);
      advance();
      paint();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    // Without motion: one settled picture, words already in place.
    const settle = () => {
      gather();
      words = [];
      for (let i = 0; i < 40; i++) advance();
      time += 4;
      paint();
    };

    refresh.current = () => {
      if (still) settle();
      else for (const w of words) if (w.keyword && chosen.current && !w.keyword.areas.includes(chosen.current)) morph(w, true);
    };

    const resize = new ResizeObserver(() => {
      const ratio = Math.min(2, devicePixelRatio);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ch = clamp(width / 74, 11.5, 16);
      cols = Math.floor(width / (ch * 0.6));
      cw = width / cols;
      rows = Math.floor(height / ch);
      ch = height / rows;
      grid = new Float32Array(cols * rows);
      near = new Float32Array(cols * rows);
      surface = new Int32Array(cols * rows);
      const box = canvas.getBoundingClientRect();
      blocked = [...stage.querySelectorAll("h2, .switch")].map((el) => {
        const b = el.getBoundingClientRect();
        return [b.left - box.left - 12, b.top - box.top - 8, b.right - box.left + 12, b.bottom - box.top + 8];
      });
      words = [];
      if (still) settle();
      else { gather(); paint(); }
    });
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !still;
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });

    // A mouse tilts it a little from anywhere. Pressing on the tile takes hold of it.
    let from: { x: number; y: number } | null = null;
    const lean = { x: 0, y: 0 };
    const move = (e: PointerEvent) => {
      if (from) {
        drag(e.clientX - from.x, e.clientY - from.y, knotUnit(width, height));
        from = { x: e.clientX, y: e.clientY };
        if (still) { gather(); paint(); }
        return;
      }
      if (e.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      pointer.x = e.clientX - box.left;
      pointer.y = e.clientY - box.top;
      pointer.over = pointer.x > 0 && pointer.y > 0 && pointer.x < width && pointer.y < height;
      pointer.toX = (e.clientX / innerWidth) * 2 - 1 - lean.x;
      pointer.toY = (e.clientY / innerHeight) * 2 - 1 - lean.y;
    };
    const press = (e: PointerEvent) => {
      if (e.button || (e.target as Element).closest(".switch")) return;
      if (e.pointerType === "mouse") e.preventDefault();
      from = { x: e.clientX, y: e.clientY };
      grip.held = true;
      pointer.over = false;
      stage.dataset.held = "";
    };
    const release = (e: PointerEvent) => {
      if (!from) return;
      from = null;
      grip.held = false;
      delete stage.dataset.held;
      if (e.pointerType !== "mouse") return;
      // Carry on from this pose instead of springing to where the mouse ended up.
      lean.x = (e.clientX / innerWidth) * 2 - 1 - pointer.toX;
      lean.y = (e.clientY / innerHeight) * 2 - 1 - pointer.toY;
    };

    resize.observe(canvas);
    watch.observe(canvas);
    addEventListener("pointermove", move);
    stage.addEventListener("pointerdown", press);
    addEventListener("pointerup", release);
    addEventListener("pointercancel", release);
    return () => {
      cancelAnimationFrame(frame);
      grip.held = false;
      delete stage.dataset.held;
      resize.disconnect();
      watch.disconnect();
      removeEventListener("pointermove", move);
      stage.removeEventListener("pointerdown", press);
      removeEventListener("pointerup", release);
      removeEventListener("pointercancel", release);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" />;
}
