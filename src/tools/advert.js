// An advert made from a design: the picture, what it is, and how to reach us, ready to post
// or send. Portrait, 1080 by 1350, as Instagram, Facebook and WhatsApp show it.

import { site } from "../data/site";
import { FONT } from "./paint";
import { isArabic, t } from "../i18n";

const lines = (c, text, wide, most) => {
  const out = [""];
  for (const word of text.split(/\s+/)) { const next = `${out.at(-1)} ${word}`.trim(); if (c.measureText(next).width <= wide || !out.at(-1)) out[out.length - 1] = next; else if (out.length < most) out.push(word); else { out[out.length - 1] += "…"; break; } }
  return out;
};
const load = (src) => new Promise((resolve) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => resolve(null); img.src = src; });

/** `picture` is a canvas of the design; `title` and `text` are what the visitor wrote. */
export async function advert({ picture, title, text, colour = "#8A1538" }) {
  await document.fonts?.load(`700 60px "Readex Pro"`).catch(() => {});
  const { default: QRCode } = await import("qrcode");
  const [W, H, PAD] = [1080, 1350, 64];
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const c = canvas.getContext("2d");
  c.fillStyle = "#FFFFFF";
  c.fillRect(0, 0, W, H);
  // The design fills the top; its edges carry on where its shape leaves room.
  const top = 800;
  c.save();
  c.beginPath();
  c.rect(0, 0, W, top);
  c.clip();
  const cover = Math.max(W / picture.width, top / picture.height);
  c.filter = "blur(36px)";
  c.drawImage(picture, (W - picture.width * cover * 1.1) / 2, (top - picture.height * cover * 1.1) / 2, picture.width * cover * 1.1, picture.height * cover * 1.1);
  c.filter = "none";
  const fit = Math.min(W / picture.width, top / picture.height);
  c.drawImage(picture, (W - picture.width * fit) / 2, (top - picture.height * fit) / 2, picture.width * fit, picture.height * fit);
  c.restore();
  // The flag's serrated edge between the picture and the words.
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(0, H);
  c.lineTo(0, top);
  const teeth = 9;
  for (let i = 0; i < teeth; i += 1) { c.lineTo(((i + 0.5) * W) / teeth, top - 58); c.lineTo(((i + 1) * W) / teeth, top); }
  c.lineTo(W, H);
  c.fill();

  const start = isArabic ? W - PAD : PAD;
  c.textAlign = isArabic ? "right" : "left";
  c.direction = isArabic ? "rtl" : "ltr";
  c.textBaseline = "alphabetic";
  c.fillStyle = "#FFFFFF";
  let y = top + 84;
  c.font = `700 62px ${FONT}`;
  for (const line of lines(c, title, W - PAD * 2, 2)) { c.fillText(line, start, y); y += 72; }
  c.font = `400 34px ${FONT}`;
  c.fillStyle = "rgba(255,255,255,.88)";
  for (const line of lines(c, text, W - PAD * 2, 2)) { c.fillText(line, start, y); y += 46; }

  // How to reach us, with a code that opens our chat.
  const code = document.createElement("canvas");
  await QRCode.toCanvas(code, `https://wa.me/${site.whatsapp}`, { margin: 1, width: 210, color: { dark: "#1F1D24", light: "#FFFFFF" } });
  const foot = H - PAD - 210;
  c.drawImage(code, isArabic ? PAD : W - PAD - 210, foot, 210, 210);
  const logo = await load(site.logo);
  if (logo) c.drawImage(logo, isArabic ? start - 84 : start, foot, 84, 84);
  const beside = isArabic ? start - 104 : start + 104;
  c.fillStyle = "#FFFFFF";
  c.font = `700 40px ${FONT}`;
  c.fillText(t(site.shortName), beside, foot + 40);
  c.font = `400 26px ${FONT}`;
  c.fillText(t(["Doha, Qatar", "الدوحة، قطر"]), beside, foot + 76);
  c.direction = "ltr";
  c.font = `700 46px ${FONT}`;
  c.fillText(site.phoneDisplay, start, foot + 150);
  c.font = `400 32px ${FONT}`;
  c.fillText(site.domain, start, foot + 198);
  return canvas;
}
