"use client";

import { useEffect, useRef } from "react";
import { keywords, type Area, type Keyword } from "@/content/site";
import { bulge, centres, clock, coast, drag, grip, knotUnit, packet, spokes, TUBE, view } from "./knot";

// A cinquefoil torus knot as a solid mesh covered in characters, turning in 3D with pulses
// of traffic running through it. Keywords are wrapped along the tube and glitch into one another.
const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&*+-/<>=!?[]{}";
const FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const TYPE = 20;

const fract = (n: number) => n - Math.floor(n);
const noise = (n: number) => fract(Math.sin(n * 127.1) * 43758.5453);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// A word sits on the tube around `step`, reading in direction `dir`. Each slot shows the
// old letter until `start`, noise until `lock`, and the new letter from then on.
type Word = {
  keyword: Keyword | null;
  step: number;
  dir: number;
  size: number;
  fit: number;
  rows: number;
  cols: number;
  from: string;
  to: string;
  start: number[];
  lock: number[];
  until: number;
  turns: number;
  lost: number;
};

export default function MeshField({ area }: { area: Area | null }) {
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
    // Small screens get a coarser mesh: the characters stay legible and phones stay cool.
    const small = canvas.clientWidth < 440 || canvas.clientHeight < 320;
    const STEPS = small ? 160 : 224, SIDES = small ? 16 : 19;
    const CENTRES = centres(STEPS), POINTS = spokes(STEPS, SIDES), FACES = spokes(STEPS, SIDES, 0.5);
    const wrap = (i: number) => ((i % STEPS) + STEPS) % STEPS;
    let width = 0, height = 0, ratio = 1, tube = 30;
    let blocked: number[][] = [];
    let words: Word[] = [];
    let frame = 0, visible = false, last = 0, time = clock.time;
    const pointer = { x: -999, y: -999, near: 0, over: false, tiltX: 0, tiltY: 0, toX: 0, toY: 0 };

    // The centre line on screen, with thickness, direction, distance run, and the ring
    // of mesh points around each step.
    const x = new Float32Array(STEPS), y = new Float32Array(STEPS), z = new Float32Array(STEPS), r = new Float32Array(STEPS);
    const tx = new Float32Array(STEPS), ty = new Float32Array(STEPS), run = new Float32Array(STEPS + 1);
    const mesh = new Float32Array(STEPS * SIDES * 3), face = new Float32Array(STEPS * SIDES * 3);

    const shape = () => {
      const { unit, turn, project } = view(grip.age, pointer.tiltX, pointer.tiltY, scrollY, width, height);
      tube = TUBE * unit;
      for (let i = 0; i < STEPS; i++) {
        const c = CENTRES[i], p = project(c), thick = TUBE * bulge(i / STEPS, time);
        x[i] = p[0]; y[i] = p[1]; z[i] = p[2]; r[i] = thick * unit * p[3];
        for (let j = 0; j < SIDES; j++) {
          const at = (i * SIDES + j) * 3, s = POINTS[i][j];
          mesh.set(project([c[0] + s[0] * thick, c[1] + s[1] * thick, c[2] + s[2] * thick]).slice(0, 3), at);
          face.set(turn(FACES[i][j]), at);
        }
      }
      for (let i = 0; i < STEPS; i++) {
        const a = wrap(i - 1), b = wrap(i + 1);
        const dx = x[b] - x[a], dy = y[b] - y[a], flat = Math.hypot(dx, dy) || 1;
        tx[i] = dx / flat; ty[i] = dy / flat;
        run[i + 1] = run[i] + Math.hypot(x[b] - x[i], y[b] - y[i]);
      }
    };

    // A point `d` pixels along the tube from a step.
    const follow = (step: number, d: number) => {
      const total = run[STEPS];
      const s = (((run[step] + d) % total) + total) % total;
      let lo = 0, hi = STEPS;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (run[mid] <= s) lo = mid; else hi = mid;
      }
      const b = wrap(lo + 1), k = (s - run[lo]) / (run[lo + 1] - run[lo] || 1);
      return { i: lo, x: x[lo] + (x[b] - x[lo]) * k, y: y[lo] + (y[b] - y[lo]) * k, z: z[lo] + (z[b] - z[lo]) * k, tx: tx[lo] + (tx[b] - tx[lo]) * k, ty: ty[lo] + (ty[b] - ty[lo]) * k };
    };
    // Is another strand in front of this step, or about to be?
    const covered = (i: number, margin: number) => {
      for (let k = 0; k < STEPS; k += 3) {
        const apart = Math.min(wrap(k - i), wrap(i - k));
        if (apart > 14 && z[k] < z[i] - tube * 0.5 && Math.hypot(x[k] - x[i], y[k] - y[i]) < r[k] + r[i] * margin) return true;
      }
      return false;
    };
    const pace = (w: { size: number }) => w.size * 0.64;

    // How well a word of `n` letters could be read here: in view, level enough, uncovered.
    const readable = (w: { step: number; dir: number; size: number }, n: number, level: number, margin = 0.85) => {
      const half = (n / 2) * pace(w);
      for (let k = -4; k <= 4; k++) {
        const p = follow(w.step, (k / 4) * half);
        if (p.tx * w.dir < level || p.x < 14 || p.x > width - 14 || p.y < 10 || p.y > height - 10) return false;
        if (blocked.some(([l, t, rr, b]) => p.x > l && p.x < rr && p.y > t && p.y < b) || covered(p.i, margin)) return false;
      }
      return true;
    };
    // Words keep clear of each other, both along the tube and across the screen.
    const spread = (w: { step: number; size: number }, n: number) => [-1, -0.5, 0, 0.5, 1].map((k) => follow(w.step, (k * n * pace(w)) / 2));
    const apart = (w: { step: number; size: number }, n: number, self: Word) => {
      const mine = spread(w, n);
      return words.every((o) => o === self || !o.start.length
        || spread(o, o.cols).every((q) => mine.every((p) => Math.hypot(p.x - q.x, p.y - q.y) > tube * 2.1)));
    };

    // Long keywords break into two even lines, which lets them be set much larger.
    const layout = (text: string) => {
      const t = text.toUpperCase();
      if (t.length <= 14) return [t];
      let best = [t];
      for (let i = 1; i < t.length; i++) {
        if (t[i] !== " ") continue;
        const pair = [t.slice(0, i).trim(), t.slice(i).trim()];
        if (Math.max(pair[0].length, pair[1].length) < Math.max(...best.map((l) => l.length))) best = pair;
      }
      return best;
    };
    const lines = new Map(keywords.map((k) => [k.text, layout(k.text)]));
    const shapeOf = (k: Keyword) => {
      const l = lines.get(k.text)!;
      return { rows: l.length, cols: Math.max(...l.map((t) => t.length)) };
    };
    // Each is set as large as the stretch it sits on allows, as a share of the tube.
    const FITS = [0.78, 0.7, 0.62, 0.54, 0.47, 0.4];
    const fitted = (step: number, dir: number, k: Keyword) => {
      const { rows, cols } = shapeOf(k);
      for (const fit of FITS) {
        if (rows > 1 && fit > 0.62) continue;
        const spot = { step, dir, fit, rows, cols, size: r[step] * fit };
        if (readable(spot, cols, 0.18, 0.6)) return spot;
      }
      return null;
    };
    // Whichever keyword has been shown least goes first. Themes come round more often.
    const shown = new Map(keywords.map((k, i) => [k.text, i < 4 ? -0.6 : Math.random() * 0.5]));
    const waiting = () => {
      const only = chosen.current;
      return keywords
        .filter((k) => (!only || k.areas.includes(only)) && !words.some((w) => w.keyword?.text === k.text))
        .sort((a, b) => shown.get(a.text)! - shown.get(b.text)!);
    };
    const count = (k: Keyword) => shown.set(k.text, shown.get(k.text)! + (keywords.indexOf(k) < 4 ? 0.6 : 1));
    const draw = (fits: (k: Keyword) => boolean) => {
      const next = waiting().slice(0, 24).find(fits) ?? null;
      if (next) count(next);
      return next;
    };

    const glitch = (w: Word, keyword: Keyword | null, quick = false) => {
      const old = Array.from({ length: w.rows }, (_, i) => w.to.slice(i * w.cols, (i + 1) * w.cols).trim());
      const next = keyword ? lines.get(keyword.text)! : old.map(() => "");
      const cols = Math.max(...old.map((t) => t.length), ...next.map((t) => t.length));
      const n = cols * w.rows;
      const set = (rows: string[]) => rows.map((t) => t.padStart(t.length + Math.floor((cols - t.length) / 2)).padEnd(cols)).join("");
      w.from = set(old);
      w.to = set(next);
      w.cols = cols;
      w.keyword = keyword;
      w.start = Array.from({ length: n }, (_, i) => time + ((i % cols) / cols) * (quick ? 0.12 : 0.28) + Math.random() * 0.08);
      w.lock = w.start.map((t) => t + (quick ? 0.12 : 0.22) + Math.random() * (quick ? 0.16 : 0.36));
      w.until = time + (keyword ? 6 + Math.random() * 3 : 0.45);
      w.lost = 0;
    };

    // The next few keywords in line each look for a stretch that suits their length: near
    // the eye, and as straight as the knot allows.
    const place = (w: Word) => {
      for (const k of waiting().slice(0, 6)) {
        let best = -1e9, found: ReturnType<typeof fitted> = null;
        for (let tries = 0; tries < 22; tries++) {
          const step = Math.floor(Math.random() * STEPS);
          const spot = fitted(step, tx[step] < 0 ? -1 : 1, k);
          if (!spot || !apart(spot, spot.cols, w)) continue;
          const a = follow(step, -tube * 1.6), b = follow(step, tube * 1.6);
          const score = (a.tx * b.tx + a.ty * b.ty) * 1.2 - (z[step] / tube) * 0.35 + tx[step] * spot.dir * 0.6 + spot.fit * 5;
          if (score > best) { best = score; found = spot; }
        }
        if (!found) continue;
        count(k);
        Object.assign(w, found, { from: "", to: "", cols: 0, turns: 2 });
        glitch(w, k);
        return true;
      }
      return false;
    };

    const advance = (dt: number) => {
      const target = small ? 3 : 4;
      if (words.length < target) words.push({ keyword: null, step: 0, dir: 1, size: 16, fit: 0.5, rows: 1, cols: 0, from: "", to: "", start: [], lock: [], until: time + words.length * 0.25, turns: 0, lost: 0 });
      for (const w of words) {
        if (w.keyword) {
          w.size += (r[w.step] * w.fit - w.size) * Math.min(1, dt * 7);
          w.lost = readable(w, w.cols, 0.05, 0.42) ? 0 : w.lost + dt;
          if (w.lost > 0.08) { glitch(w, null, true); continue; }
        }
        if (time < w.until) continue;
        if (!w.keyword) { w.start = []; if (!place(w)) w.until = time + 0.12; continue; }
        const next = --w.turns > 0 ? draw((k) => {
          const spot = shapeOf(k).rows === w.rows ? fitted(w.step, w.dir, k) : null;
          return spot && spot.fit > 0.45 && apart(spot, spot.cols, w) ? ((w.fit = spot.fit), true) : false;
        }) : null;
        glitch(w, next);
      }
    };

    const order: { z: number; quad: number; paint?: () => void }[] = [];
    const paint = () => {
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      order.length = 0;

      // Letters go into the same depth order as the mesh, so strands pass over them.
      const quiet = new Float32Array(STEPS);
      const hush = (i: number, reach: number) => {
        for (let k = -reach; k <= reach; k++) quiet[wrap(i + k)] = Math.max(quiet[wrap(i + k)], Math.min(1, (reach + 1 - Math.abs(k)) / 3));
      };
      for (const w of words) {
        const n = w.start.length;
        // How sharply the tube turns under the word, to space the inner and outer lines evenly.
        const reach = (w.cols * pace(w)) / 2, a = follow(w.step, -reach), b = follow(w.step, reach);
        const bend = w.rows > 1 ? Math.atan2(a.tx * b.ty - a.ty * b.tx, a.tx * b.tx + a.ty * b.ty) / (2 * reach) : 0;
        for (let i = 0; i < n; i++) {
          // Two-line keywords sit either side of the tube's middle.
          const off = (Math.floor(i / w.cols) - (w.rows - 1) / 2) * w.size * 1.1 * w.dir;
          const p = follow(w.step, (w.dir * ((i % w.cols) - (w.cols - 1) / 2) * pace(w)) / clamp(1 - bend * off, 0.72, 1.25));
          p.x -= p.ty * off;
          p.y += p.tx * off;
          const seed = w.step * 31 + i * 7.3;
          const dx = p.x - pointer.x, dy = p.y - pointer.y;
          const touched = Math.exp(-(dx * dx + dy * dy) / 3600) * pointer.near > 0.3 + noise(seed + Math.floor(time * 7)) * 0.6;
          const settled = time >= w.lock[i], begun = time >= w.start[i];
          const letter = begun ? w.to[i] : w.from[i];
          const busy = (begun && !settled) || (letter !== " " && (touched || noise(seed + Math.floor(time * 9) * 3.7) > 0.997));
          if (!busy && letter === " ") { if (w.keyword && w.to.trim()[0]) hush(p.i, 4); continue; }
          hush(p.i, 5);
          const char = busy ? GLYPHS[Math.floor(noise(seed + Math.floor(time * 24) * 1.7) * GLYPHS.length)] : letter;
          order.push({ z: p.z - tube * 2.1, quad: -1, paint: () => {
            const s = (w.size / TYPE) * ratio, a = p.tx * w.dir * s, b = p.ty * w.dir * s;
            ctx.setTransform(a, b, -b, a, p.x * ratio, p.y * ratio);
            if (busy) {
              const jump = (noise(seed + Math.floor(time * 18)) - 0.5) * 7;
              ctx.fillStyle = "rgb(255 84 96 / 0.75)";
              ctx.fillText(char, -2.2, jump);
              ctx.fillStyle = "rgb(70 160 255 / 0.95)";
              ctx.fillText(char, 1.6, jump * 0.4);
            } else {
              ctx.fillStyle = chosen.current ? "rgb(150 200 255)" : "rgb(255 255 255)";
              ctx.fillText(char, 0, 0);
            }
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
          } });
        }
      }

      for (let i = 0; i < STEPS; i++) {
        for (let j = 0; j < SIDES; j++) {
          const at = i * SIDES + j;
          if (face[at * 3 + 2] < 0.08) order.push({ z: z[i] + face[at * 3 + 2] * r[i], quad: at });
        }
      }
      order.sort((a, b) => b.z - a.z);

      const bold = `700 ${TYPE}px ${FONT}`, fine = `500 ${TYPE * 0.5}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const item of order) {
        if (item.paint) { ctx.font = bold; item.paint(); continue; }
        const i = Math.floor(item.quad / SIDES), j = item.quad % SIDES, i2 = wrap(i + 1), j2 = (j + 1) % SIDES;
        const a = item.quad * 3, b = (i2 * SIDES + j) * 3, c = (i2 * SIDES + j2) * 3, d = (i * SIDES + j2) * 3;
        const nx = face[a], ny = face[a + 1], nz = face[a + 2];
        const lit = Math.max(0, -0.38 * nx - 0.5 * ny - 0.78 * nz);
        const haze = clamp(0.72 - (z[i] / height) * 1.25, 0.26, 1.1);
        // Pulses of traffic run through the tube.
        const pulse = ((p) => Math.exp(-p * 9) * Math.min(1, p * 22) ** 2 * 1.5)(packet(i / STEPS, time));
        const dx = mesh[a] - pointer.x, dy = mesh[a + 1] - pointer.y;
        const glow = clamp(pulse * 0.9 + Math.exp(-(dx * dx + dy * dy) / 5200) * pointer.near, 0, 1);
        // Characters step back where a word is written over them.
        const aside = ny * tx[i] - nx * ty[i];
        const calm = 1 - quiet[i] * clamp((0.62 - Math.abs(aside)) * 6, 0, 1);
        const shade = lit * lit * haze * (0.5 + 0.5 * calm);
        ctx.beginPath();
        ctx.moveTo(mesh[b], mesh[b + 1]);
        ctx.lineTo(mesh[a], mesh[a + 1]);
        ctx.lineTo(mesh[d], mesh[d + 1]);
        ctx.lineTo(mesh[c], mesh[c + 1]);
        ctx.fillStyle = `rgb(${(21 + shade * 38 + glow * 6) | 0} ${(23 + shade * 45 + glow * 26) | 0} ${(27 + shade * 60 + glow * 62) | 0})`;
        ctx.fill();
        const line = (0.16 + 0.78 * lit * haze + glow * 0.35) * calm;
        const tint = `${(188 - glow * 88) | 0} ${(203 - glow * 23) | 0} ${(226 + glow * 29) | 0}`;
        // Every face of the mesh carries a character that keeps changing.
        if (line < 0.03) continue;
        ctx.font = fine;
        ctx.fillStyle = `rgb(${tint} / ${line.toFixed(2)})`;
        const glyph = noise(item.quad + Math.floor(time * (0.6 + noise(item.quad) * 2)));
        ctx.fillText(GLYPHS[Math.floor(glyph * GLYPHS.length)], (mesh[a] + mesh[c]) / 2, (mesh[a + 1] + mesh[c + 1]) / 2);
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
      shape();
      advance(dt);
      paint();
      frame = visible ? requestAnimationFrame(tick) : 0;
    };

    // Without motion: one settled picture, words already in place.
    const settle = () => {
      shape();
      words = [];
      for (let i = 0; i < 30; i++) { advance(0); for (const w of words) if (!w.keyword) w.until = 0; }
      for (const w of words) w.lock = w.lock.map(() => 0);
      for (const w of words) w.start = w.start.map(() => 0);
      paint();
    };

    refresh.current = () => {
      if (still) settle();
      else for (const w of words) if (w.keyword && chosen.current && !w.keyword.areas.includes(chosen.current)) {
        glitch(w, draw((k) => {
          const spot = shapeOf(k).rows === w.rows ? fitted(w.step, w.dir, k) : null;
          return spot && spot.fit > 0.45 && apart(spot, spot.cols, w) ? ((w.fit = spot.fit), true) : false;
        }), true);
      }
    };

    const resize = new ResizeObserver(() => {
      ratio = Math.min(2, devicePixelRatio);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const box = canvas.getBoundingClientRect();
      blocked = [...stage.querySelectorAll("h2, .switch")].map((el) => {
        const b = el.getBoundingClientRect();
        // The heading fades what is behind it, so keep words well away from it.
        const pad = el.tagName === "H2" && !small ? 44 : 14;
        return [b.left - box.left - pad, b.top - box.top - pad, b.right - box.left + pad, b.bottom - box.top + pad];
      });
      words = [];
      if (still) settle();
      else { shape(); paint(); }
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
        if (still) { shape(); paint(); }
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
