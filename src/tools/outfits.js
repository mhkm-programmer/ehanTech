// Clothes drawn over a passport photo: a suit, a shirt, a thobe, a blazer,
// an abaya with shayla, a girl's dress or a baby top. Everything is drawn in the
// photo's frame, below the chin, so it follows the head guide.

export const outfits = [
  ["none", ["Own clothes", "الملابس كما هي"]],
  ["suit", ["Men: suit and tie", "رجال: بدلة وربطة عنق"]],
  ["shirt", ["Men: shirt", "رجال: قميص"]],
  ["thobe", ["Men: thobe", "رجال: ثوب"]],
  ["blazer", ["Women: blazer", "نساء: بليزر"]],
  ["abaya", ["Women: abaya and shayla", "نساء: عباية وشيلة"]],
  ["boy", ["Boy: shirt", "ولد: قميص"]],
  ["girl", ["Girl: dress", "بنت: فستان"]],
  ["baby", ["Baby: soft top", "رضيع: قميص ناعم"]],
];

/** Garment colours each outfit offers; the first is used unless another is chosen. */
export const outfitColours = {
  suit: [["#1E2533", ["Navy", "كحلي"]], ["#141414", ["Black", "أسود"]], ["#4A4E57", ["Grey", "رمادي"]]],
  shirt: [["#F7F7F5", ["White", "أبيض"]], ["#CFE0F2", ["Light blue", "أزرق فاتح"]], ["#2B3A55", ["Dark blue", "أزرق غامق"]]],
  thobe: [["#FBFBF8", ["White", "أبيض"]], ["#E9E4D8", ["Cream", "كريمي"]]],
  blazer: [["#151515", ["Black", "أسود"]], ["#1E2533", ["Navy", "كحلي"]], ["#7A1F35", ["Maroon", "عنابي"]]],
  abaya: [["#101010", ["Black", "أسود"]], ["#2A2A33", ["Charcoal", "فحمي"]]],
  boy: [["#CFE0F2", ["Light blue", "أزرق فاتح"]], ["#F7F7F5", ["White", "أبيض"]], ["#2E5A3A", ["Green", "أخضر"]]],
  girl: [["#E9A3B8", ["Pink", "وردي"]], ["#9FB8E3", ["Blue", "أزرق"]], ["#B03048", ["Red", "أحمر"]]],
  baby: [["#F4E6C8", ["Cream", "كريمي"]], ["#CFE3F7", ["Baby blue", "أزرق فاتح"]], ["#F5CFDB", ["Baby pink", "وردي فاتح"]]],
};

const shade = (hex, by) => {
  const n = parseInt(hex.slice(1), 16);
  const part = (v) => Math.max(0, Math.min(255, Math.round(v + by * 255)));
  return `rgb(${part(n >> 16)}, ${part((n >> 8) & 255)}, ${part(n & 255)})`;
};

/**
 * Draws `kind` on context `c` (identity transform) for a W × H photo.
 * `head` is the guide oval { x, y, rx, ry } in pixels; `lift` moves the clothes
 * up or down and `size` widens them, both as shares of the photo.
 */
export function drawOutfit(c, kind, W, H, head, { colour, lift = 0, size = 1, fit, cover = false, part = "all" } = {}) {
  if (!kind || kind === "none") return;
  const main = colour || outfitColours[kind][0][0];
  // With a fit from the photo, the clothes sit on the person's own neck and shoulders.
  const u = (fit ? fit.half * W : W / 2) * size;
  const cx = fit ? fit.x * W : W / 2;
  const ny = (fit ? fit.y * H : head.y + head.ry * 0.93) + lift * H; // the neck, just under the chin
  const P = (x, y) => [cx + x * u, ny + y * u];
  const path = (points, close = true) => {
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(...P(x, y)) : c.moveTo(...P(x, y))));
    if (close) c.closePath();
  };
  const fill = (colourOf, points) => { path(points); c.fillStyle = colourOf; c.fill(); };

  c.save();
  // Shawl first, so the body joins it at the neck.
  if (kind === "abaya" && part !== "body") {
    c.beginPath();
    c.ellipse(head.x, head.y + head.ry * 0.12, head.rx * 1.42, head.ry * 1.22, 0, 0, Math.PI * 2);
    c.ellipse(head.x, head.y + head.ry * 0.1, head.rx * 1.0, head.ry * 0.92, 0, 0, Math.PI * 2);
    c.fillStyle = main;
    c.fill("evenodd");
  }

  if (part === "shawl") { c.restore(); return; }
  // The body, from the neck to below the frame.
  const neck = kind === "abaya" ? 0.36 : kind === "baby" || kind === "girl" ? 0.2 : 0.22;
  c.beginPath();
  c.moveTo(...P(-neck, -0.02));
  c.bezierCurveTo(...P(-0.5, 0.06), ...P(-0.85, 0.12), ...P(-1.02, 0.34));
  c.lineTo(...P(-1.2, 2));
  c.lineTo(...P(1.2, 2));
  c.lineTo(...P(1.02, 0.34));
  c.bezierCurveTo(...P(0.85, 0.12), ...P(0.5, 0.06), ...P(neck, -0.02));
  c.quadraticCurveTo(...P(0, kind === "thobe" ? 0.1 : 0.14), ...P(-neck, -0.02));
  const body = c.createLinearGradient(0, ny, 0, ny + u * 1.2);
  body.addColorStop(0, shade(main, 0.06));
  body.addColorStop(1, shade(main, -0.08));
  c.fillStyle = body;
  c.fill();
  if (cover) {
    // Fill everything below the neckline too; the person's own outline then
    // trims it, so the clothes take the shape of their real shoulders.
    c.beginPath();
    c.moveTo(...P(-neck, -0.02));
    c.lineTo(...P(-8, -0.02));
    c.lineTo(...P(-8, 6));
    c.lineTo(...P(8, 6));
    c.lineTo(...P(8, -0.02));
    c.lineTo(...P(neck, -0.02));
    c.quadraticCurveTo(...P(0, kind === "thobe" ? 0.1 : 0.14), ...P(-neck, -0.02));
    c.fill();
  }

  const white = "#F6F6F3";
  const line = shade(main, -0.18);
  c.lineWidth = Math.max(1, u * 0.012);
  c.strokeStyle = line;

  if (kind === "suit" || kind === "blazer") {
    const inner = kind === "suit" ? white : "#EFE9E1";
    fill(inner, [[-0.24, -0.03], [0.24, -0.03], [0, kind === "suit" ? 0.62 : 0.5]]);
    if (kind === "suit") {
      // Shirt collar, then the tie.
      fill("#FFFFFF", [[-0.24, -0.04], [-0.02, 0.12], [-0.28, 0.17]]);
      fill("#FFFFFF", [[0.24, -0.04], [0.02, 0.12], [0.28, 0.17]]);
      fill("#7A1F35", [[-0.05, 0.11], [0.05, 0.11], [0.085, 0.5], [0, 0.6], [-0.085, 0.5]]);
      fill(shade("#7A1F35", -0.08), [[-0.055, 0.06], [0.055, 0.06], [0.045, 0.13], [-0.045, 0.13]]);
    }
    // Lapels.
    fill(shade(main, 0.1), [[-0.24, -0.03], [-0.36, 0.22], [-0.24, 0.27], [0, 0.66], [-0.08, 0.3]]);
    fill(shade(main, 0.1), [[0.24, -0.03], [0.36, 0.22], [0.24, 0.27], [0, 0.66], [0.08, 0.3]]);
    path([[-0.24, -0.03], [-0.36, 0.22], [-0.24, 0.27], [0, 0.66]], false); c.stroke();
    path([[0.24, -0.03], [0.36, 0.22], [0.24, 0.27], [0, 0.66]], false); c.stroke();
  }
  if (kind === "shirt" || kind === "boy") {
    fill(shade(main, 0.05), [[-0.23, -0.05], [-0.01, 0.13], [-0.3, 0.19]]);
    fill(shade(main, 0.05), [[0.23, -0.05], [0.01, 0.13], [0.3, 0.19]]);
    path([[-0.23, -0.05], [-0.01, 0.13], [-0.3, 0.19]]); c.stroke();
    path([[0.23, -0.05], [0.01, 0.13], [0.3, 0.19]]); c.stroke();
    path([[0, 0.13], [0, 2]], false); c.stroke();
    c.fillStyle = line;
    for (const y of [0.3, 0.55, 0.8]) { c.beginPath(); c.arc(...P(0.03, y), u * 0.016, 0, Math.PI * 2); c.fill(); }
  }
  if (kind === "thobe") {
    // Band collar and a short placket with buttons.
    c.beginPath();
    c.moveTo(...P(-0.22, -0.02));
    c.quadraticCurveTo(...P(0, 0.1), ...P(0.22, -0.02));
    c.stroke();
    path([[0, 0.08], [0, 0.5]], false); c.stroke();
    c.fillStyle = shade(main, -0.25);
    for (const y of [0.18, 0.32, 0.46]) { c.beginPath(); c.arc(...P(0.035, y), u * 0.014, 0, Math.PI * 2); c.fill(); }
  }
  if (kind === "girl") {
    // A rounded collar.
    c.fillStyle = "#FFFFFF";
    for (const side of [-1, 1]) {
      c.beginPath();
      c.ellipse(...P(side * 0.14, 0.08), u * 0.15, u * 0.1, side * 0.35, 0, Math.PI * 2);
      c.fill();
    }
  }
  if (kind === "baby") {
    c.beginPath();
    c.moveTo(...P(-0.2, -0.02));
    c.quadraticCurveTo(...P(0, 0.14), ...P(0.2, -0.02));
    c.lineWidth = u * 0.03;
    c.strokeStyle = shade(main, -0.12);
    c.stroke();
  }
  c.restore();
}

/**
 * Where the neck and shoulders are in a framed photo, from the person's outline
 * (`mask`, drawn the same way as the photo, transparent outside the person).
 * Returns { x, y, half } as shares of the frame, or null when it cannot tell.
 */
export function fitOf(mask, headBottom) {
  const w = 120;
  const h = Math.max(1, Math.round((mask.height / mask.width) * w));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(mask, 0, 0, w, h);
  const { data } = x.getImageData(0, 0, w, h);
  const rows = [];
  for (let y = 0; y < h; y++) {
    let [l, r] = [w, -1];
    for (let i = 0; i < w; i++) if (data[(y * w + i) * 4 + 3] > 128) [l, r] = [Math.min(l, i), i];
    rows.push(r < 0 ? null : [l, r]);
  }
  // Walk up from the bottom: the outline narrows from the shoulders to the neck,
  // then widens again at the jaw. The narrow stretch between is the neck.
  const from = Math.round(headBottom * h * 0.8);
  const width = (y) => (rows[y] ? rows[y][1] - rows[y][0] : 0);
  let min = -1;
  for (let y = h - 1; y >= from; y--) {
    if (!rows[y]) continue;
    if (min < 0 || width(y) <= width(min)) min = y;
    else if (width(y) > width(min) * 1.15) break;
  }
  if (min < 0) return null;
  // The middle of the narrow stretch.
  let [top, bottom] = [min, min];
  while (top > from && rows[top - 1] && width(top - 1) <= width(min) * 1.06) top--;
  while (bottom < h - 1 && rows[bottom + 1] && width(bottom + 1) <= width(min) * 1.06) bottom++;
  const neck = Math.round(top + (bottom - top) * 0.7);
  if (neck < 0) return null;
  let widest = 0;
  for (let y = neck; y < h; y++) if (rows[y]) widest = Math.max(widest, rows[y][1] - rows[y][0]);
  const [l, r] = rows[neck];
  // The body outline reaches 1.02 units out at the shoulder line.
  return { x: (l + r) / 2 / w, y: (neck + 1) / h, half: Math.max(widest / 2 / w / 1.02, 0.3) };
}
