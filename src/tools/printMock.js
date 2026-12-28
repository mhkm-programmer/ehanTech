// Draws a finished printed product: the design flat, on a cup or shirt, on a stand or a shop front.

import { drawLayers } from "./designLayers";
import { drawItem } from "./shopPreview";

/** Draws one side of a design, `short` pixels along its shorter side. */
export const drawSide = (canvas, side, format, short = 800) => {
  const a = format.aspect;
  [canvas.width, canvas.height] = [Math.round(short * Math.max(1, a)), Math.round(short * Math.max(1, 1 / a))];
  const c = canvas.getContext("2d");
  const [w, h] = [canvas.width, canvas.height];
  if (format.cut) {
    c.beginPath();
    if (format.cut === "circle") c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    else c.roundRect(0, 0, w, h, (format.cut / Math.min(...format.size)) * short);
    c.clip();
  }
  if (side.paper) { c.fillStyle = side.paper; c.fillRect(0, 0, w, h); }
  drawLayers(c, side.layers, w, h);
  return canvas;
};
export const sideCanvas = (side, format, short) => drawSide(document.createElement("canvas"), side, format, short);

// Where the design goes on a product drawn by shopPreview.js, in its 400 units.
const on = { mug: ["mug", 112, 112, 166, 176], tshirt: ["tshirt", 138, 112, 124, 160], bottle: ["bottle", 142, 150, 116, 150], bag: ["bag", 108, 140, 184, 200], box: ["box", 112, 112, 176, 176] };
const shade = (c, blur = 26, y = 12) => { c.shadowColor = "rgba(20,20,30,.28)"; c.shadowBlur = blur; c.shadowOffsetY = y; };
const none = (c) => { c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0; };
/** Puts a picture as large as it fits in a box. */
const fit = (c, art, x, y, w, h) => { const k = Math.min(w / art.width, h / art.height); const [aw, ah] = [art.width * k, art.height * k]; c.drawImage(art, x + (w - aw) / 2, y + (h - ah) / 2, aw, ah); return [x + (w - aw) / 2, y + (h - ah) / 2, aw, ah]; };

/** The finished product on an 800 × 800 picture. `colour` is that of the product itself. */
export const drawMock = (canvas, sides, format, colour) => {
  const arts = sides.map((s) => sideCanvas(s, format, 600));
  const [art] = arts;
  const mock = format.mock || "flat";
  if (on[mock]) {
    const [shape, x, y, w, h] = on[mock];
    drawItem(canvas, shape, { colour, plain: true });
    const c = canvas.getContext("2d");
    c.setTransform(2, 0, 0, 2, 0, 0);
    fit(c, art, x, y, w, h);
    return canvas;
  }
  canvas.width = canvas.height = 800;
  const c = canvas.getContext("2d");
  const wall = c.createLinearGradient(0, 0, 0, 800);
  wall.addColorStop(0, "#F3F2EF");
  wall.addColorStop(1, "#DFE0E2");
  c.fillStyle = wall;
  c.fillRect(0, 0, 800, 800);
  if (mock === "stamp") {
    c.fillStyle = "#FFFFFF"; shade(c); c.fillRect(90, 90, 620, 620); none(c);
    c.globalAlpha = 0.9;
    c.translate(400, 400); c.rotate(-0.08); fit(c, art, -240, -240, 480, 480);
  } else if (mock === "rollup") {
    c.fillStyle = "#8F979F"; c.beginPath(); c.roundRect(225, 728, 350, 30, 10); c.fill();
    shade(c); fit(c, art, 220, 24, 360, 708); none(c);
  } else if (mock === "shopfront") {
    c.fillStyle = "#CFC7B9"; c.fillRect(40, 120, 720, 640);
    c.fillStyle = "#9FB9C7"; c.fillRect(90, 390, 270, 370); c.fillRect(440, 390, 270, 370);
    c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(110, 410, 34, 330); c.fillRect(460, 410, 34, 330);
    c.fillStyle = "#4A4A4F"; c.fillRect(384, 390, 32, 370);
    shade(c); fit(c, art, 55, 140, 690, 215); none(c);
  } else if (mock === "frame" || mock === "book" || mock === "cushion") {
    const [x, y, w, h] = (() => { const k = Math.min(560 / art.width, 560 / art.height); return [400 - (art.width * k) / 2, 400 - (art.height * k) / 2, art.width * k, art.height * k]; })();
    shade(c, 34, 16);
    if (mock === "frame") { c.fillStyle = colour || "#2B2A2E"; c.fillRect(x - 34, y - 34, w + 68, h + 68); none(c); c.fillStyle = "#FFFFFF"; c.fillRect(x - 14, y - 14, w + 28, h + 28); c.drawImage(art, x, y, w, h); }
    if (mock === "book") { c.fillStyle = "#FFFFFF"; c.fillRect(x + 12, y + 12, w, h); none(c); c.fillStyle = "#E6E7EA"; for (let i = 0; i < 5; i += 1) c.fillRect(x + w + 2 + i * 2, y + 14, 1, h - 4); c.drawImage(art, x, y, w, h); c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(x, y, 16, h); }
    if (mock === "cushion") { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(400, y + 34, x + w, y); c.quadraticCurveTo(x + w - 34, 400, x + w, y + h); c.quadraticCurveTo(400, y + h - 34, x, y + h); c.quadraticCurveTo(x + 34, 400, x, y); c.fillStyle = "#FFFFFF"; c.fill(); none(c); c.save(); c.clip(); c.drawImage(art, x, y, w, h); const g = c.createRadialGradient(400, 380, 60, 400, 400, 400); g.addColorStop(0, "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(0,0,0,.22)"); c.fillStyle = g; c.fillRect(x, y, w, h); c.restore(); }
  } else if (mock === "lanyard") {
    c.strokeStyle = colour || "#8A1538"; c.lineWidth = 26; c.beginPath(); c.moveTo(300, 0); c.lineTo(384, 150); c.moveTo(500, 0); c.lineTo(416, 150); c.stroke();
    c.fillStyle = "#AEB5BC"; c.beginPath(); c.roundRect(372, 140, 56, 44, 8); c.fill();
    shade(c); fit(c, art, 200, 180, 400, 570); none(c);
  } else if (mock === "sheet") {
    c.fillStyle = "#FFFFFF"; shade(c); c.fillRect(70, 70, 660, 660); none(c);
    for (let i = 0; i < 9; i += 1) { shade(c, 8, 3); fit(c, art, 90 + (i % 3) * 212, 90 + Math.floor(i / 3) * 212, 196, 196); } none(c);
  } else if (mock === "pen") {
    c.translate(400, 400); c.rotate(-0.32);
    c.fillStyle = colour || "#1F1D24"; shade(c); c.beginPath(); c.roundRect(-330, -44, 600, 88, 44); c.fill(); none(c);
    c.fillStyle = "#C5CAD0"; c.beginPath(); c.moveTo(270, -30); c.lineTo(350, 0); c.lineTo(270, 30); c.fill(); c.fillRect(-300, -58, 190, 14);
    fit(c, art, -230, -36, 420, 72);
  } else if (arts.length > 1) {
    const wide = format.aspect > 1;
    const place = (picture, x, y, turn) => { c.save(); c.translate(x, y); c.rotate(turn); shade(c); fit(c, picture, wide ? -270 : -215, wide ? -200 : -290, wide ? 540 : 430, wide ? 400 : 580); c.restore(); };
    place(arts[1], wide ? 455 : 510, wide ? 265 : 380, 0.09);
    place(art, wide ? 345 : 300, wide ? 530 : 420, -0.05);
  } else { shade(c, 34, 16); fit(c, art, 70, 70, 660, 660); }
  none(c);
  return canvas;
};
