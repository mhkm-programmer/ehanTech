// The live preview of a personalised shop item: the product drawn in the chosen
// colour with the customer's logo or photo and name on it. Drawn on a 400 × 400
// canvas so the customer can save it and send it with the order.

import { printShapes } from "./printPreview";

const SIZE = 400;

const shade = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))));
  return `rgb(${c.join(",")})`;
};
const isLight = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (n >> 16) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 150;
};

const roundRect = (c, x, y, w, h, r) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};

/** The logo or photo, fitted inside [x, y, w, h], with the name under it. */
const art = (c, { image, text, colour }, x, y, w, h, fill) => {
  const ink = isLight(colour) ? "#1F1D24" : "#FFFFFF";
  const words = text?.trim();
  const room = words ? h * 0.74 : h;
  if (image) {
    c.save();
    roundRect(c, x, y, w, room, 6);
    c.clip();
    const k = fill ? Math.max(w / image.width, room / image.height) : Math.min(w / image.width, room / image.height);
    const [iw, ih] = [image.width * k, image.height * k];
    c.drawImage(image, x + (w - iw) / 2, y + (room - ih) / 2, iw, ih);
    c.restore();
  }
  if (words) {
    let px = Math.min(h * (image ? 0.18 : 0.3), 46);
    c.font = `700 ${px}px "Readex Pro", system-ui, sans-serif`;
    while (c.measureText(words).width > w && px > 10) {
      px -= 1;
      c.font = `700 ${px}px "Readex Pro", system-ui, sans-serif`;
    }
    c.fillStyle = ink;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(words, x + w / 2, image ? y + room + (h - room) / 2 : y + h / 2);
  }
};

const shapes = {
  case: (c, o) => {
    const [x, y, w, h] = [125, 30, 150, 300];
    c.fillStyle = o.colour;
    roundRect(c, x, y, w, h, 26);
    c.fill();
    art(c, o, x + 14, y + 92, w - 28, h - 110, true);
    c.fillStyle = shade(o.colour, isLight(o.colour) ? -0.25 : 0.3);
    roundRect(c, x + 12, y + 12, 58, 70, 16);
    c.fill();
    c.fillStyle = "#15161A";
    for (const [cx, cy] of [[x + 30, y + 32], [x + 52, y + 32], [x + 30, y + 60]]) {
      c.beginPath();
      c.arc(cx, cy, 9, 0, Math.PI * 2);
      c.fill();
    }
  },
  mug: (c, o) => {
    c.strokeStyle = o.colour;
    c.lineWidth = 22;
    c.beginPath();
    c.arc(300, 200, 52, -Math.PI / 2.4, Math.PI / 2.4);
    c.stroke();
    c.fillStyle = o.colour;
    roundRect(c, 90, 90, 210, 230, [8, 8, 26, 26]);
    c.fill();
    c.fillStyle = shade(o.colour, -0.15);
    c.fillRect(90, 90, 210, 12);
    art(c, o, 110, 120, 170, 170);
  },
  bottle: (c, o) => {
    c.fillStyle = "#C8A464";
    roundRect(c, 170, 40, 60, 50, 6);
    c.fill();
    c.fillStyle = shade(o.colour, 0.2);
    c.fillRect(185, 88, 30, 22);
    c.fillStyle = o.colour;
    roundRect(c, 110, 108, 180, 240, 30);
    c.fill();
    c.fillStyle = "rgba(255,255,255,.18)";
    roundRect(c, 124, 120, 24, 210, 12);
    c.fill();
    art(c, o, 140, 170, 120, 130);
  },
  watch: (c, o) => {
    c.fillStyle = shade(o.colour, -0.25);
    roundRect(c, 160, 10, 80, 380, 18);
    c.fill();
    c.fillStyle = "#C9CDD1";
    c.beginPath();
    c.arc(200, 200, 112, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = o.colour;
    c.beginPath();
    c.arc(200, 200, 96, 0, Math.PI * 2);
    c.fill();
    c.save();
    c.beginPath();
    c.arc(200, 200, 96, 0, Math.PI * 2);
    c.clip();
    art(c, o, 135, 140, 130, 120);
    c.restore();
  },
  wallet: (c, o) => {
    c.fillStyle = o.colour;
    roundRect(c, 60, 100, 280, 200, 20);
    c.fill();
    c.setLineDash([7, 6]);
    c.strokeStyle = shade(o.colour, isLight(o.colour) ? -0.35 : 0.35);
    c.lineWidth = 2;
    roundRect(c, 72, 112, 256, 176, 14);
    c.stroke();
    c.setLineDash([]);
    art(c, o, 110, 140, 180, 120);
  },
  glasses: (c, o) => {
    c.fillStyle = o.colour;
    roundRect(c, 50, 140, 300, 120, 60);
    c.fill();
    c.fillStyle = shade(o.colour, -0.2);
    c.fillRect(50, 196, 300, 8);
    art(c, o, 110, 150, 180, 100);
  },
  tshirt: (c, o) => {
    c.fillStyle = o.colour;
    c.beginPath();
    c.moveTo(140, 40);
    c.quadraticCurveTo(200, 80, 260, 40);
    c.lineTo(360, 90);
    c.lineTo(325, 160);
    c.lineTo(290, 140);
    c.lineTo(290, 370);
    c.lineTo(110, 370);
    c.lineTo(110, 140);
    c.lineTo(75, 160);
    c.lineTo(40, 90);
    c.closePath();
    c.fill();
    c.strokeStyle = shade(o.colour, -0.2);
    c.lineWidth = 2;
    c.stroke();
    art(c, o, 140, 120, 120, 150);
  },
  card: (c, o) => {
    c.fillStyle = "rgba(0,0,0,.18)";
    roundRect(c, 58, 128, 300, 175, 10);
    c.fill();
    c.fillStyle = o.colour;
    roundRect(c, 50, 120, 300, 175, 10);
    c.fill();
    art(c, o, 75, 140, 250, 135);
  },
  paper: (c, o) => {
    c.fillStyle = "rgba(0,0,0,.15)";
    c.fillRect(102, 32, 212, 300);
    c.fillStyle = "#FFFFFF";
    c.fillRect(94, 24, 212, 300);
    c.fillStyle = o.colour;
    c.fillRect(94, 24, 212, 60);
    art(c, { ...o, colour: "#FFFFFF" }, 114, 100, 172, 200);
  },
  bag: (c, o) => {
    c.strokeStyle = shade(o.colour, -0.3);
    c.lineWidth = 8;
    c.beginPath();
    c.arc(200, 110, 50, Math.PI, 0);
    c.stroke();
    c.fillStyle = o.colour;
    c.beginPath();
    c.moveTo(90, 110);
    c.lineTo(310, 110);
    c.lineTo(330, 370);
    c.lineTo(70, 370);
    c.closePath();
    c.fill();
    art(c, o, 120, 160, 160, 170);
  },
  frame: (c, o) => {
    c.fillStyle = o.colour;
    c.fillRect(60, 50, 280, 300);
    c.fillStyle = "#FFFFFF";
    c.fillRect(82, 72, 236, 256);
    art(c, { ...o, colour: "#FFFFFF" }, 92, 82, 216, 236, true);
  },
  box: (c, o) => {
    c.fillStyle = o.colour;
    roundRect(c, 90, 90, 220, 220, 36);
    c.fill();
    art(c, o, 115, 115, 170, 170);
  },
};

Object.assign(shapes, printShapes);
/** Shapes that print words, so the form also asks for a second line. */
export const wordy = new Set(Object.keys(printShapes));

/** Draws `shape` on the canvas. o = { colour, text, line2, image, choices }. */
export function drawItem(canvas, shape, o) {
  canvas.width = SIZE;
  canvas.height = SIZE;
  const c = canvas.getContext("2d");
  const back = c.createLinearGradient(0, 0, 0, SIZE);
  back.addColorStop(0, "#F4F4F2");
  back.addColorStop(1, "#E4E5E7");
  c.fillStyle = back;
  c.fillRect(0, 0, SIZE, SIZE);
  c.fillStyle = "rgba(0,0,0,.08)";
  c.beginPath();
  c.ellipse(200, 372, 150, 14, 0, 0, Math.PI * 2);
  c.fill();
  (shapes[shape] || shapes.box)(c, { choices: {}, ...o, colour: /^#[0-9a-f]{6}$/i.test(o.colour) ? o.colour : "#2E2D31" });
}

export const previewColours = [
  ["#1F1D24", ["Black", "أسود"]],
  ["#FFFFFF", ["White", "أبيض"]],
  ["#8A1538", ["Maroon", "عنابي"]],
  ["#1F2A44", ["Navy", "كحلي"]],
  ["#C8A464", ["Gold", "ذهبي"]],
  ["#B4B9BE", ["Silver", "فضي"]],
  ["#6B3F2A", ["Brown", "بني"]],
  ["#2F5D50", ["Green", "أخضر"]],
  ["#E7A9B8", ["Pink", "وردي"]],
];
