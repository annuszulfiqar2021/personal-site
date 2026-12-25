export type Rect = { x: number; y: number; w: number; h: number };
type Point = [number, number];

// Traces the outline around a group of boxes, `pad` away from them, as one SVG
// path with circular outer and inner corners.
export function outline(rects: Rect[], pad: number, outer: number, inner: number) {
  const boxes = rects.map((r) => [r.x - pad, r.y - pad, r.x + r.w + pad, r.y + r.h + pad]);
  // Edges within a few pixels of each other count as aligned.
  const lines = (values: number[]) =>
    values.sort((a, b) => a - b).filter((v, i, all) => i === 0 || v - all[i - 1] > 3);
  const xs = lines(boxes.flatMap((b) => [b[0], b[2]]));
  const ys = lines(boxes.flatMap((b) => [b[1], b[3]]));
  const filled = (c: number, r: number) => {
    if (c < 0 || r < 0 || c >= xs.length - 1 || r >= ys.length - 1) return false;
    const x = (xs[c] + xs[c + 1]) / 2, y = (ys[r] + ys[r + 1]) / 2;
    return boxes.some((b) => x > b[0] && x < b[2] && y > b[1] && y < b[3]);
  };

  // Clockwise boundary edges, keyed by the corner they start from.
  const edges = new Map<string, Point>();
  const add = (a: Point, b: Point) => edges.set(a.join(), b);
  for (let r = 0; r < ys.length - 1; r++) {
    for (let c = 0; c < xs.length - 1; c++) {
      if (!filled(c, r)) continue;
      if (!filled(c, r - 1)) add([c, r], [c + 1, r]);
      if (!filled(c + 1, r)) add([c + 1, r], [c + 1, r + 1]);
      if (!filled(c, r + 1)) add([c + 1, r + 1], [c, r + 1]);
      if (!filled(c - 1, r)) add([c, r + 1], [c, r]);
    }
  }

  let path = "";
  while (edges.size) {
    const first = edges.keys().next().value!;
    const loop: Point[] = [];
    let at = first;
    do {
      const [c, r] = at.split(",").map(Number);
      const to = edges.get(at);
      if (!to) break;
      loop.push([xs[c], ys[r]]);
      edges.delete(at);
      at = to.join();
    } while (at !== first);

    const n = loop.length;
    const corners = loop.filter((p, i) => {
      const a = loop[(i + n - 1) % n], b = loop[(i + 1) % n];
      return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
    });
    const count = corners.length;
    const length = (i: number) => {
      const a = corners[i % count], b = corners[(i + 1) % count];
      return Math.hypot(b[0] - a[0], b[1] - a[1]);
    };
    const turns = corners.map((p, i) => {
      const a = corners[(i + count - 1) % count], b = corners[(i + 1) % count];
      return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]);
    });
    const wanted = turns.map((turn) => (turn > 0 ? outer : inner));
    // Corners only shrink when two of them truly do not fit on the edge they share.
    const fit = (i: number) => Math.min(1, length(i) / (wanted[i % count] + wanted[(i + 1) % count]));
    corners.forEach((p, i) => {
      const a = corners[(i + count - 1) % count], b = corners[(i + 1) % count];
      const before = length(i + count - 1), after = length(i), turn = turns[i];
      const radius = wanted[i] * Math.min(fit(i + count - 1), fit(i));
      const toward = (q: Point, length: number) =>
        `${(p[0] + ((q[0] - p[0]) / length) * radius).toFixed(2)} ${(p[1] + ((q[1] - p[1]) / length) * radius).toFixed(2)}`;
      path += `${i ? "L" : "M"}${toward(a, before)}`;
      path += `A${radius.toFixed(2)} ${radius.toFixed(2)} 0 0 ${turn > 0 ? 1 : 0} ${toward(b, after)}`;
    });
    path += "Z";
  }
  return path;
}
