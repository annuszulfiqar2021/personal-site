"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Cell } from "@/content/site";
import { outline, type Rect } from "./outline";

// Corners are concentric, so the channel between bubbles keeps one width:
// a bubble's outer corner is its box corner plus the padding, and an inner corner
// is the neighbour's outer corner plus the channel. Any step in an outline needs
// at least RADIUS + PAD + (SPACING - PAD + RADIUS), or 92, to fit both curves.
const RADIUS = 24;
const SPACING = 44;
const PAD = 14;
const SWELL = 4;

// Groups a paper with its links inside one bubble that follows their outline.
// `still` pieces, such as the years, do not react to the pointer.
export default function Cluster({ cells, dimmed, still: quiet, children }: { cells: Cell[]; dimmed?: boolean; still?: boolean; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const left = Math.min(...cells.map(([x]) => x));
  const top = Math.min(...cells.map(([, y]) => y));
  const width = Math.max(...cells.map(([x, , w]) => x + w)) - left;
  const height = Math.max(...cells.map(([, y, , h]) => y + h)) - top;

  useEffect(() => {
    const el = root.current!;
    const still = quiet || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rects: Rect[] = [];
    let scale = 1;
    let pad = PAD, target = PAD, speed = 0, frame = 0, last = 0;

    const draw = () => path.current!.setAttribute("d", outline(rects, pad * scale, (RADIUS + pad) * scale, (RADIUS + SPACING - pad) * scale));
    const measure = () => {
      // On the board everything scales together; on phones the groups just stack.
      scale = getComputedStyle(el).position === "absolute" ? el.offsetWidth / width : 1;
      rects = [...el.children]
        .filter((c): c is HTMLElement => c instanceof HTMLElement)
        .map((c) => ({ x: c.offsetLeft, y: c.offsetTop, w: c.offsetWidth, h: c.offsetHeight }));
      draw();
    };
    // A light spring, so the bubble gives a little when the pointer arrives.
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      speed += ((target - pad) * 260 - speed * 15) * dt;
      pad += speed * dt;
      const settled = Math.abs(target - pad) < 0.05 && Math.abs(speed) < 0.5;
      if (settled) { pad = target; speed = 0; }
      draw();
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const go = (to: number) => () => {
      target = to;
      if (!frame && !still) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const swell = go(PAD + SWELL), rest = go(PAD);
    const light = (on: boolean) => {
      if (on) el.dataset.lit = "";
      else delete el.dataset.lit;
      (on ? swell : rest)();
    };
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") light(true); };
    const leave = (e: PointerEvent) => { if (e.pointerType === "mouse") light(false); };
    // Without a mouse, the paper crossing the middle of the screen lights up instead.
    const middle = new IntersectionObserver(([entry]) => light(entry.isIntersecting), { rootMargin: "-42% 0px -57% 0px" });
    if (!quiet && matchMedia("(hover: none)").matches) middle.observe(el);

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (!quiet) {
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointerleave", leave);
    }
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      middle.disconnect();
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
    };
  }, [width, quiet]);

  return (
    <div ref={root} className="cluster" data-still={quiet} data-dimmed={dimmed} style={{ "--left": left, "--top": top, "--width": width, "--height": height } as CSSProperties}>
      <svg className="bubble" aria-hidden="true"><path ref={path} /></svg>
      {children}
    </div>
  );
}
