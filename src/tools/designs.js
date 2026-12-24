// Picture designs made from a few keywords: a palette chosen from what the words are
// about, an emoji or the customer's photo, and six layouts. Drawn at any size, so the
// same design fits a square post, a story, a Facebook or Google ad.
// No AI and no network: the keywords pick colours, icons and wording from fixed lists.

import { suggestEmoji } from "./writer";

const FONT = "system-ui, 'Segoe UI', Tahoma, 'Readex Pro', sans-serif";
const EMOJI = "'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif";

/** Colour sets by mood: [background, second, accent, text]. */
const moods = [
  [/sale|offer|discount|off|%|خصم|عرض|تخفيض/i, [["#C1121F", "#780000", "#FFD60A", "#FFFFFF"], ["#FFD60A", "#FFB703", "#C1121F", "#1F1D24"]]],
  [/eid|ramadan|عيد|رمضان|mubarak|مبارك/i, [["#14532D", "#052E16", "#E9C46A", "#FFFFFF"], ["#1F1D24", "#3A2E1F", "#E9C46A", "#FFFFFF"]]],
  [/qatar|national|قطر|الوطني/i, [["#8A1538", "#5C0E25", "#FFFFFF", "#FFFFFF"], ["#FFFFFF", "#F1E9EC", "#8A1538", "#8A1538"]]],
  [/job|hiring|vacanc|وظيف|توظيف|career/i, [["#1F3A5F", "#0F1F33", "#4CC9F0", "#FFFFFF"], ["#F1F5F9", "#E2E8F0", "#1F3A5F", "#0F172A"]]],
  [/food|restaurant|coffee|cafe|مطعم|قهوة|طعام/i, [["#9A3412", "#431407", "#FDBA74", "#FFFFFF"], ["#FFF7ED", "#FFEDD5", "#C2410C", "#431407"]]],
  [/wedding|birthday|party|زفاف|عيد ميلاد|حفل/i, [["#BE185D", "#831843", "#FBCFE8", "#FFFFFF"], ["#FDF2F8", "#FCE7F3", "#BE185D", "#500724"]]],
  [/clean|ac|cool|تنظيف|تكييف/i, [["#0E7490", "#164E63", "#A5F3FC", "#FFFFFF"], ["#ECFEFF", "#CFFAFE", "#0E7490", "#083344"]]],
  [/build|construction|renovation|بناء|ترميم|مقاول/i, [["#1F1D24", "#3F3F46", "#F59E0B", "#FFFFFF"], ["#F59E0B", "#D97706", "#1F1D24", "#1F1D24"]]],
  [/phone|mobile|computer|laptop|هاتف|جوال|كمبيوتر/i, [["#111827", "#1E3A8A", "#60A5FA", "#FFFFFF"], ["#EEF2FF", "#E0E7FF", "#4338CA", "#1E1B4B"]]],
  [/perfume|oud|عطر|عود|watch|ساعة/i, [["#1C1917", "#44403C", "#D4A373", "#FFFFFF"], ["#FAF5EF", "#EDE0D4", "#7F5539", "#3B2A1E"]]],
];
const plain = [["#8A1538", "#3B0A18", "#F4E9D8", "#FFFFFF"], ["#F4F1EC", "#E7E1D8", "#8A1538", "#1F1D24"]];

export const palettesFor = (words) => moods.find(([re]) => re.test(words))?.[1] || plain;

export const layouts = [
  ["bold", ["Bold", "عريض"]],
  ["split", ["Photo and text", "صورة ونص"]],
  ["frame", ["Framed", "بإطار"]],
  ["ribbon", ["Ribbon", "شريط"]],
  ["badge", ["Price badge", "شارة السعر"]],
  ["clean", ["Clean", "بسيط"]],
];

/** Ready sizes for each place an ad or post goes. */
export const sizes = [
  ["post", ["Instagram and Facebook post", "منشور إنستغرام وفيسبوك"], 1080, 1080],
  ["portrait", ["Instagram and Facebook feed, tall", "منشور طولي"], 1080, 1350],
  ["story", ["Story, Reels, TikTok, Snapchat", "ستوري وريلز وتيك توك وسناب"], 1080, 1920],
  ["link", ["Facebook link ad, Google, LinkedIn", "إعلان رابط فيسبوك وجوجل ولينكدإن"], 1200, 628],
  ["x", ["X (Twitter) post", "منشور إكس (تويتر)"], 1600, 900],
  ["rect", ["Google display 300 × 250", "إعلان جوجل 300 × 250"], 300, 250],
  ["leader", ["Google banner 728 × 90", "بانر جوجل 728 × 90"], 728, 90],
  ["sky", ["Google side 160 × 600", "إعلان جوجل جانبي 160 × 600"], 160, 600],
  ["youtube", ["YouTube thumbnail", "صورة مصغرة يوتيوب"], 1280, 720],
];

/** Breaks text into rows that fit `maxW`, keeping the lines the writer started. */
const wrap = (c, text, maxW) => {
  const rows = [];
  for (const line of text.split("\n")) {
    let row = "";
    for (const w of line.split(/[ \t]+/).filter(Boolean)) {
      const next = row ? `${row} ${w}` : w;
      if (c.measureText(next).width > maxW && row) {
        rows.push(row);
        row = w;
      } else row = next;
    }
    if (row) rows.push(row);
  }
  return rows;
};
/** Writes `text` in at most `maxRows` rows inside the box, as big as fits up to `px`. */
const block = (c, text, x, y, w, h, px, { weight = 800, colour, align = "center", maxRows = 3 } = {}) => {
  if (!text) return 0;
  let size = px;
  let rows;
  for (;;) {
    c.font = `${weight} ${size}px ${FONT}`;
    rows = wrap(c, text, w);
    if ((rows.length <= maxRows && rows.length * size * 1.15 <= h) || size < 9) break;
    size -= Math.max(1, Math.round(size * 0.06));
  }
  rows = rows.slice(0, maxRows);
  c.fillStyle = colour;
  c.textAlign = align;
  c.textBaseline = "middle";
  const lineH = size * 1.15;
  const top = y + (h - rows.length * lineH) / 2 + lineH / 2;
  const ax = align === "center" ? x + w / 2 : align === "right" ? x + w : x;
  rows.forEach((r, i) => c.fillText(r, ax, top + i * lineH));
  return rows.length * lineH;
};
/** Fills the box with the photo. `focus` moves ({ x, y } from 0 to 1) and zooms it. */
const cover = (c, image, x, y, w, h, focus = {}) => {
  const { x: fx = 0.5, y: fy = 0.5, zoom = 1 } = focus;
  const k = Math.max(w / image.width, h / image.height) * zoom;
  const [iw, ih] = [image.width * k, image.height * k];
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.drawImage(image, x + (w - iw) * fx, y + (h - ih) * fy, iw, ih);
  c.restore();
};
/** The shop's logo on a white tile in a top corner. */
const logoTile = (c, image, w, h, rtl) => {
  const u = Math.min(w, h);
  const box = u * (w / h > 1.6 ? 0.3 : 0.17);
  const k = Math.min(box / image.width, box / image.height);
  const [lw, lh] = [image.width * k, image.height * k];
  const m = u * 0.035;
  const x = rtl ? w - lw - m * 2 : m;
  c.save();
  c.shadowColor = "rgba(0,0,0,.18)";
  c.shadowBlur = u * 0.02;
  c.fillStyle = "#FFFFFF";
  c.beginPath();
  c.roundRect(x, m, lw + m, lh + m, u * 0.015);
  c.fill();
  c.restore();
  c.drawImage(image, x + m / 2, m * 1.5, lw, lh);
};
const pill = (c, text, cx, cy, px, bg, fg) => {
  if (!text) return;
  c.font = `800 ${px}px ${FONT}`;
  const w = c.measureText(text).width + px * 1.6;
  c.fillStyle = bg;
  c.beginPath();
  c.roundRect(cx - w / 2, cy - px * 0.95, w, px * 1.9, px * 0.95);
  c.fill();
  c.fillStyle = fg;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, cx, cy);
};
const icon = (c, emoji, cx, cy, px) => {
  if (!emoji) return;
  c.font = `${px}px ${EMOJI}`;
  c.fillStyle = "#1F1D24";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(emoji, cx, cy);
};

/**
 * Draws a design. d = { w, h, layout, palette: [bg, bg2, accent, ink], title, sub,
 * cta, price, emoji, image, rtl }.
 */
export function drawDesign(canvas, d) {
  const { w, h } = d;
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  c.direction = d.rtl ? "rtl" : "ltr";
  const [bg, bg2, accent, ink] = d.palette;
  const u = Math.min(w, h);
  const wide = w / h > 1.6;
  const tall = h / w > 1.4;
  const pad = u * 0.07;
  const g = c.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, bg);
  g.addColorStop(1, bg2);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const onAccent = /^#(f|e|d|c)/i.test(accent) ? "#1F1D24" : "#FFFFFF";
  const titlePx = u * (wide ? 0.2 : 0.11);
  const subPx = u * (wide ? 0.09 : 0.045);

  switch (d.layout) {
    case "split": {
      // The photo fills one side, the words the other.
      const side = wide ? [w * 0.45, 0, w * 0.55, h] : [0, h * 0.55, w, h * 0.45];
      const pic = wide ? [0, 0, w * 0.45, h] : [0, 0, w, h * 0.55];
      if (d.image) cover(c, d.image, ...pic, d.focus);
      else {
        c.fillStyle = accent;
        c.fillRect(...pic);
        icon(c, d.emoji || "★", pic[0] + pic[2] / 2, pic[1] + pic[3] / 2, Math.min(pic[2], pic[3]) * 0.45);
      }
      c.fillStyle = bg;
      c.fillRect(...side);
      const [x, y, sw, sh] = side;
      const used = block(c, d.title, x + pad, y + pad * 0.6, sw - pad * 2, sh * 0.55, titlePx, { colour: ink, maxRows: wide ? 2 : 3 });
      block(c, d.sub, x + pad, y + pad * 0.6 + Math.max(used, sh * 0.5), sw - pad * 2, sh * 0.2, subPx, { weight: 500, colour: ink, maxRows: 2 });
      if (!wide || h > 200) pill(c, d.cta, x + sw / 2, y + sh - pad * 0.9, subPx * 0.9, accent, onAccent);
      break;
    }
    case "frame": {
      if (d.image) {
        cover(c, d.image, 0, 0, w, h, d.focus);
        c.fillStyle = "rgba(0,0,0,.45)";
        c.fillRect(0, 0, w, h);
      }
      c.strokeStyle = accent;
      c.lineWidth = u * 0.015;
      c.strokeRect(pad * 0.6, pad * 0.6, w - pad * 1.2, h - pad * 1.2);
      const textInk = d.image ? "#FFFFFF" : ink;
      if (!wide) icon(c, d.emoji, w / 2, h * (tall ? 0.3 : 0.24), u * 0.14);
      block(c, d.title, pad * 1.4, wide ? pad : h * (tall ? 0.38 : 0.36), w - pad * 2.8, h * (wide ? 0.5 : 0.3), titlePx, { colour: textInk });
      block(c, d.sub, pad * 1.4, wide ? h * 0.58 : h * (tall ? 0.66 : 0.68), w - pad * 2.8, h * 0.12, subPx, { weight: 500, colour: textInk, maxRows: 2 });
      if (!wide) pill(c, d.cta, w / 2, h * (tall ? 0.8 : 0.85), subPx, accent, onAccent);
      break;
    }
    case "ribbon": {
      if (d.image) cover(c, d.image, 0, 0, w, h, d.focus);
      const band = wide ? [0, 0, w, h] : [0, h * 0.58, w, h * 0.42];
      c.fillStyle = d.image ? `${bg}E6` : bg;
      c.fillRect(...band);
      if (!d.image && !wide) icon(c, d.emoji, w / 2, h * 0.29, u * 0.26);
      c.fillStyle = accent;
      c.save();
      c.translate(w - u * 0.18, u * 0.12);
      c.rotate(Math.PI / 4);
      c.fillRect(-u * 0.4, -u * 0.06, u * 0.8, u * 0.12);
      c.restore();
      const [x, y, bw, bh] = band;
      block(c, d.title, x + pad, y + pad * 0.5, bw - pad * 2, bh * 0.55, titlePx, { colour: ink, maxRows: 2 });
      block(c, [d.sub, d.cta].filter(Boolean).join(" · "), x + pad, y + bh * 0.62, bw - pad * 2, bh * 0.3, subPx, { weight: 600, colour: ink, maxRows: 2 });
      break;
    }
    case "badge": {
      if (d.image) {
        cover(c, d.image, 0, 0, w, h, d.focus);
        c.fillStyle = "rgba(0,0,0,.35)";
        c.fillRect(0, 0, w, h);
      } else if (!wide) icon(c, d.emoji, w * 0.3, h * 0.32, u * 0.22);
      const r = u * (wide ? 0.38 : 0.2);
      const [bx, by] = wide ? [w - r - pad, h / 2] : [w - r - pad, r + pad];
      c.fillStyle = accent;
      c.beginPath();
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const rr = i % 2 ? r * 0.88 : r;
        c[i ? "lineTo" : "moveTo"](bx + Math.cos(a) * rr, by + Math.sin(a) * rr);
      }
      c.fill();
      block(c, d.price || "NEW", bx - r * 0.7, by - r * 0.5, r * 1.4, r, r * 0.42, { colour: onAccent, maxRows: 2 });
      const textInk = d.image ? "#FFFFFF" : ink;
      const tw = wide ? w - r * 2 - pad * 3 : w - pad * 2;
      block(c, d.title, pad, wide ? pad * 0.5 : h * 0.52, tw, wide ? h * 0.62 : h * 0.28, titlePx, { colour: textInk, align: wide ? "left" : "center", maxRows: wide ? 2 : 3 });
      block(c, [d.sub, d.cta].filter(Boolean).join(" · "), pad, wide ? h * 0.66 : h * 0.84, tw, wide ? h * 0.28 : h * 0.1, subPx, { weight: 600, colour: textInk, align: wide ? "left" : "center", maxRows: 1 });
      break;
    }
    case "clean": {
      c.fillStyle = "#FFFFFF";
      c.fillRect(0, 0, w, h);
      c.fillStyle = bg;
      c.fillRect(0, 0, wide ? u * 0.06 : w, wide ? h : u * 0.025);
      if (d.image && !wide) cover(c, d.image, pad, h * 0.1, w - pad * 2, h * 0.42, d.focus);
      else if (!wide) icon(c, d.emoji, w / 2, h * 0.3, u * 0.2);
      const x = wide ? pad + u * 0.06 : pad;
      block(c, d.title, x, wide ? pad * 0.5 : h * 0.56, w - x - pad, wide ? h * 0.6 : h * 0.22, titlePx, { colour: "#1F1D24", align: wide ? "left" : "center", maxRows: 2 });
      block(c, d.sub, x, wide ? h * 0.65 : h * 0.78, w - x - pad, wide ? h * 0.3 : h * 0.08, subPx, { weight: 500, colour: "#5B5E66", align: wide ? "left" : "center", maxRows: 1 });
      if (!wide) pill(c, d.cta, w / 2, h * 0.9, subPx * 0.9, bg, /^#(f|e)/i.test(bg) ? "#1F1D24" : "#FFFFFF");
      break;
    }
    default: {
      // Bold: one big line over the colour, the icon or photo above.
      if (d.image && !wide) {
        cover(c, d.image, 0, 0, w, h * 0.5, d.focus);
        const fade = c.createLinearGradient(0, h * 0.3, 0, h * 0.5);
        fade.addColorStop(0, "rgba(0,0,0,0)");
        fade.addColorStop(1, bg2);
        c.fillStyle = fade;
        c.fillRect(0, h * 0.3, w, h * 0.2);
      } else {
        c.fillStyle = "rgba(255,255,255,.07)";
        c.beginPath();
        c.arc(w * 0.88, h * 0.12, u * 0.4, 0, Math.PI * 2);
        c.fill();
        if (!wide) icon(c, d.emoji, w / 2, h * 0.26, u * 0.2);
        else icon(c, d.emoji, w - h * 0.5, h / 2, h * 0.5);
      }
      const tw = wide ? w - h - pad : w - pad * 2;
      block(c, d.title, pad, wide ? pad * 0.4 : h * 0.5, tw, wide ? h * 0.6 : h * 0.3, titlePx * 1.1, { colour: ink, align: wide ? "left" : "center", maxRows: 3 });
      c.fillStyle = accent;
      if (!wide) c.fillRect(w / 2 - u * 0.08, h * 0.81, u * 0.16, u * 0.012);
      block(c, [d.sub, wide ? d.cta : ""].filter(Boolean).join(" · "), pad, wide ? h * 0.66 : h * 0.84, tw, wide ? h * 0.3 : h * 0.08, subPx, { weight: 600, colour: ink, align: wide ? "left" : "center", maxRows: 1 });
      if (!wide) pill(c, d.cta, w / 2, h * 0.93, subPx * 0.85, accent, onAccent);
    }
  }
  if (d.logo) logoTile(c, d.logo, w, h, d.rtl);
}

/** The emoji, palettes and a headline suggested by the keywords. */
export function ideasFor(keywords) {
  const words = keywords.trim();
  return { emoji: suggestEmoji(words, 3), palettes: palettesFor(words) };
}
