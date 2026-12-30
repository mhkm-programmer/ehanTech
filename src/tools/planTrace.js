// Finds the walls in a picture of a floor plan, so they can be moved, stretched and removed.
// Walls are long dark bars; a wall drawn as two thin lines is joined into one. Used by DrawingPad.jsx.

/** Walls as [{ x1, y1, x2, y2, thick }] in shares of the picture's width and height. */
export const findWalls = (picture) => {
  const k = Math.min(1, 900 / Math.max(picture.width, picture.height));
  const [w, h] = [Math.round(picture.width * k), Math.round(picture.height * k)];
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.imageSmoothingQuality = "high";
  c.fillStyle = "#fff"; c.fillRect(0, 0, w, h);
  c.drawImage(picture, 0, 0, w, h);
  const { data } = c.getImageData(0, 0, w, h);
  const light = new Float32Array(w * h);
  const sums = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y += 1) { let row = 0; for (let x = 0; x < w; x += 1) { const i = (y * w + x) * 4; const n = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11; light[y * w + x] = n; row += n; sums[(y + 1) * (w + 1) + x + 1] = sums[y * (w + 1) + x + 1] + row; } }
  // Dark compared with what is round it, so a grey scan or a photo of a paper works too.
  const reach = Math.round(Math.max(w, h) / 14);
  const dark = new Uint8Array(w * h);
  for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) {
    const [x0, y0, x1, y1] = [Math.max(0, x - reach), Math.max(0, y - reach), Math.min(w, x + reach), Math.min(h, y + reach)];
    const mean = (sums[y1 * (w + 1) + x1] - sums[y0 * (w + 1) + x1] - sums[y1 * (w + 1) + x0] + sums[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    dark[y * w + x] = light[y * w + x] < mean * 0.78 && light[y * w + x] < 170 ? 1 : 0;
  }
  const size = Math.max(w, h);
  const least = size * 0.045;
  const most = size * 0.035; // no wall is thicker

  /** Bars along one direction: runs of dark pixels in each row, joined with those of the rows beside it. */
  const barsOf = (long, wide, at) => {
    const bars = [];
    let open = [];
    for (let b = 0; b < wide; b += 1) {
      const runs = [];
      let [from, gap] = [-1, 0];
      for (let a = 0; a <= long; a += 1) {
        if (a < long && at(a, b)) { if (from < 0) from = a; gap = 0; } else if (from >= 0) { gap += 1; if (gap > 2 || a === long) { if (a - gap - from + 1 >= least) runs.push([from, a - gap + 1]); from = -1; gap = 0; } }
      }
      const next = [];
      for (const [p, q] of runs) {
        const mate = open.find((o) => !o.used && Math.min(q, o.to) - Math.max(p, o.from) > 0.75 * Math.max(q - p, o.to - o.from));
        if (mate) { mate.used = true; next.push({ from: p, to: q, bar: Object.assign(mate.bar, { b1: b, from: Math.min(mate.bar.from, p), to: Math.max(mate.bar.to, q) }) }); } else { const bar = { from: p, to: q, b0: b, b1: b }; bars.push(bar); next.push({ from: p, to: q, bar }); }
      }
      open = next;
    }
    return bars.map((o) => ({ from: o.from, to: o.to, mid: (o.b0 + o.b1 + 1) / 2, thick: o.b1 - o.b0 + 1 })).filter((o) => o.thick <= most && o.to - o.from > o.thick * 2.5);
  };
  /** A slightly turned scan breaks a wall into steps: bars that touch become one. */
  const joinSteps = (bars) => {
    const list = bars.map((o) => ({ ...o }));
    for (let again = true; again;) {
      again = false;
      for (let i = 0; i < list.length && !again; i += 1) for (let j = i + 1; j < list.length; j += 1) {
        const [p, q] = [list[i], list[j]];
        if (Math.abs(p.mid - q.mid) > (p.thick + q.thick) / 2 + 1.5 || Math.min(p.to, q.to) - Math.max(p.from, q.from) < -3) continue;
        const [a, b] = [p.to - p.from, q.to - q.from];
        list[i] = { from: Math.min(p.from, q.from), to: Math.max(p.to, q.to), mid: (p.mid * a + q.mid * b) / (a + b), thick: Math.max(p.thick, q.thick) };
        list.splice(j, 1);
        again = true;
        break;
      }
    }
    return list;
  };
  const pairUp = (bars) => {
    const done = [];
    const list = bars.sort((a, b) => a.mid - b.mid).map((o) => ({ ...o }));
    for (const o of list) {
      if (o.used) continue;
      const mate = list.find((q) => q !== o && !q.used && q.mid > o.mid && q.mid - o.mid < size * 0.028 && Math.min(o.to, q.to) - Math.max(o.from, q.from) > 0.55 * Math.min(o.to - o.from, q.to - q.from) && o.thick < size * 0.008 && q.thick < size * 0.008);
      if (mate) { mate.used = true; done.push({ from: Math.min(o.from, mate.from), to: Math.max(o.to, mate.to), mid: (o.mid + mate.mid) / 2, thick: mate.mid - o.mid, sure: true }); } else done.push({ ...o, sure: o.thick >= size * 0.0055 });
    }
    return done;
  };
  let across = pairUp(joinSteps(barsOf(w, h, (a, b) => dark[b * w + a])));
  let down = pairUp(joinSteps(barsOf(h, w, (a, b) => dark[a * w + b])));
  // Thin single lines are furniture and size lines when the plan has real walls.
  if (across.filter((o) => o.sure).length + down.filter((o) => o.sure).length >= 4) { across = across.filter((o) => o.sure); down = down.filter((o) => o.sure); }
  // Ends that nearly meet another wall are put on it.
  const meet = size * 0.03;
  const reachTo = (list, others) => { for (const o of list) for (const end of ["from", "to"]) { let best = [meet, null]; for (const q of others) if (o.mid > q.from - meet && o.mid < q.to + meet && Math.abs(q.mid - o[end]) < best[0]) best = [Math.abs(q.mid - o[end]), q.mid]; if (best[1] !== null) o[end] = best[1]; } };
  reachTo(across, down);
  reachTo(down, across);
  return [
    ...across.map((o) => ({ x1: o.from / w, y1: o.mid / h, x2: o.to / w, y2: o.mid / h, thick: o.thick / size })),
    ...down.map((o) => ({ x1: o.mid / w, y1: o.from / h, x2: o.mid / w, y2: o.to / h, thick: o.thick / size })),
  ].filter((o) => Math.hypot((o.x2 - o.x1) * w, (o.y2 - o.y1) * h) > least).slice(0, 250);
};
