// Life-like previews of printed products: the stamp as it prints, the bill book with
// its carbon copies, the business card front and back, and so on. Each draws on the
// 400 × 400 shop preview canvas from the customer's choices, text, colour and logo.
//
// o = { colour, text, line2, image, choices }, choices holding the English option
// the customer picked for each question, by key (shape, ink, kind, finish...).

const FONT = '"Readex Pro", system-ui, sans-serif';
const inks = { Blue: "#1D3E9C", Black: "#1F1D24", Red: "#B3202A" };

const font = (c, px, weight = 600) => {
  c.font = `${weight} ${px}px ${FONT}`;
};
/** Writes text centred at (x, y), shrinking it to fit `w`. */
const fit = (c, text, x, y, w, px, weight = 600, align = "center") => {
  let size = px;
  font(c, size, weight);
  while (c.measureText(text).width > w && size > 6) font(c, --size, weight);
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(text, x, y);
};
const logo = (c, image, x, y, w, h) => {
  if (!image) return false;
  const k = Math.min(w / image.width, h / image.height);
  c.drawImage(image, x + (w - image.width * k) / 2, y + (h - image.height * k) / 2, image.width * k, image.height * k);
  return true;
};
/** A placeholder mark where the logo goes. */
const mark = (c, x, y, r, colour) => {
  c.fillStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#FFFFFF";
  fit(c, "LOGO", x, y, r * 1.6, r * 0.55, 700);
};
const shadow = (c, on = true) => {
  c.shadowColor = on ? "rgba(0,0,0,.22)" : "transparent";
  c.shadowBlur = on ? 14 : 0;
  c.shadowOffsetY = on ? 6 : 0;
};
const lines = (c, x, y, w, n, gap, colour = "#D9DBDF") => {
  c.fillStyle = colour;
  for (let i = 0; i < n; i++) c.fillRect(x, y + i * gap, i === n - 1 ? w * 0.6 : w, 3);
};
// Text can take several lines: the first is the name, the rest join the second line.
const rows = (text) => (text || "").split("\n").map((l) => l.trim()).filter(Boolean);
const name = (o, fallback = "Your Company") => rows(o.text)[0] || fallback;
const second = (o, fallback) => [...rows(o.text).slice(1), ...rows(o.line2)].join(" · ") || fallback;

/** Text written along a circle, centred on `at` (radians, -PI/2 is the top). */
const arcText = (c, text, cx, cy, r, at, px, inside = false) => {
  font(c, px, 700);
  const chars = [...text];
  const widths = chars.map((ch) => c.measureText(ch).width + px * 0.12);
  const total = widths.reduce((a, b) => a + b, 0);
  let angle = at + ((inside ? 1 : -1) * total) / r / 2;
  c.textAlign = "center";
  c.textBaseline = "middle";
  chars.forEach((ch, i) => {
    const step = widths[i] / r;
    angle += (inside ? -1 : 1) * step / 2;
    c.save();
    c.translate(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
    c.rotate(angle + (inside ? -Math.PI / 2 : Math.PI / 2));
    c.fillText(ch, 0, 0);
    c.restore();
    angle += (inside ? -1 : 1) * step / 2;
  });
};

/** Rubs out a little ink, the way a real rubber stamp prints. */
const worn = (c, x, y, w, h) => {
  const img = c.getImageData(x, y, w, h);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < img.data.length; i += 4) if (img.data[i + 3] && rnd() < 0.12) img.data[i + 3] *= 0.35 + rnd() * 0.4;
  c.putImageData(img, x, y);
};

export const printShapes = {
  stamp: (c, o) => {
    const ink = inks[o.choices.ink] || inks.Blue;
    const kind = o.choices.shape || "Round";
    // The paper it is stamped on.
    c.fillStyle = "#FFFFFF";
    shadow(c);
    c.fillRect(40, 40, 320, 320);
    shadow(c, false);
    lines(c, 70, 300, 260, 2, 18, "#E6E7EA");
    // The impression is drawn on its own layer so it can be worn.
    const layer = document.createElement("canvas");
    layer.width = layer.height = 400;
    const s = layer.getContext("2d");
    s.strokeStyle = s.fillStyle = ink;
    const title = name(o).toUpperCase();
    const sub = second(o, "DOHA - QATAR").toUpperCase();
    if (kind === "Round" || kind === "Oval") {
      const [rx, ry] = kind === "Oval" ? [140, 100] : [118, 118];
      s.save();
      s.translate(200, 190);
      s.scale(1, ry / rx);
      s.lineWidth = 5;
      s.beginPath();
      s.arc(0, 0, rx, 0, Math.PI * 2);
      s.stroke();
      s.lineWidth = 2;
      s.beginPath();
      s.arc(0, 0, rx - 12, 0, Math.PI * 2);
      s.stroke();
      s.beginPath();
      s.arc(0, 0, rx - 44, 0, Math.PI * 2);
      s.stroke();
      arcText(s, title, 0, 0, rx - 28, -Math.PI / 2, Math.min(22, (Math.PI * (rx - 28) * 1.1) / Math.max(title.length, 1)));
      arcText(s, sub, 0, 0, rx - 28, Math.PI / 2, 15, true);
      for (const a of [Math.PI, 0]) {
        s.beginPath();
        s.arc(Math.cos(a) * (rx - 28), 0, 4, 0, Math.PI * 2);
        s.fill();
      }
      s.restore();
      if (o.image) {
        s.save();
        s.beginPath();
        s.arc(200, 190, 62, 0, Math.PI * 2);
        s.clip();
        logo(s, o.image, 150, 145, 100, 90);
        s.globalCompositeOperation = "source-in";
        s.fillRect(130, 120, 140, 140);
        s.restore();
      } else {
        fit(s, "★", 200, 190, 80, 44, 700);
      }
    } else {
      const [w, h] = kind === "Square" ? [230, 230] : [290, 160];
      const [x, y] = [200 - w / 2, 190 - h / 2];
      s.lineWidth = 5;
      s.strokeRect(x, y, w, h);
      s.lineWidth = 2;
      s.strokeRect(x + 9, y + 9, w - 18, h - 18);
      const hasLogo = o.image && kind === "Square";
      if (hasLogo) {
        logo(s, o.image, x + 40, y + 24, w - 80, h * 0.42);
        s.globalCompositeOperation = "source-in";
        s.fillRect(x, y, w, h * 0.55);
        s.globalCompositeOperation = "source-over";
      }
      fit(s, title, 200, hasLogo ? y + h * 0.66 : y + h * 0.36, w - 40, 26, 800);
      s.fillRect(x + 30, (hasLogo ? y + h * 0.76 : y + h * 0.52), w - 60, 2);
      fit(s, sub, 200, hasLogo ? y + h * 0.86 : y + h * 0.68, w - 40, 16, 600);
    }
    worn(s, 40, 40, 320, 320);
    c.globalAlpha = 0.88;
    c.drawImage(layer, 0, 0);
    c.globalAlpha = 1;
  },

  billbook: (c, o) => {
    const copies = /Three/.test(o.choices.copies || "") ? 3 : 2;
    const tints = ["#FFF6C8", "#FFD9E2", "#FFFFFF"].slice(3 - copies);
    const [x, y, w, h] = [70, 30, 260, 340];
    // The carbon copies peek out under the top sheet.
    tints.forEach((tint, i) => {
      const k = (tints.length - 1 - i) * 6;
      c.fillStyle = tint;
      shadow(c, i === 0);
      c.fillRect(x + k, y + k, w, h);
    });
    shadow(c, false);
    c.fillStyle = "#3A3A3A";
    c.fillRect(x - 8, y, 10, h);
    c.fillStyle = "#FFFFFF";
    c.fillRect(x, y, w, h);
    c.fillStyle = o.colour;
    c.fillRect(x, y, w, 58);
    const light = /^#(f|e|d)/i.test(o.colour);
    if (!logo(c, o.image, x + 8, y + 7, 46, 44)) mark(c, x + 30, y + 29, 18, light ? "#1F1D24" : "rgba(255,255,255,.25)");
    c.fillStyle = light ? "#1F1D24" : "#FFFFFF";
    fit(c, name(o), x + 62, y + 22, w - 72, 15, 700, "left");
    fit(c, second(o, "Tel: +974 0000 0000 · Doha"), x + 62, y + 42, w - 72, 10, 500, "left");
    c.fillStyle = "#1F1D24";
    fit(c, (o.choices.kind || "Cash bill").toUpperCase(), x + w / 2, y + 78, w - 20, 14, 800);
    if (o.choices.numbering !== "Not numbered") {
      c.fillStyle = "#C21A2A";
      fit(c, "No. 0001", x + w - 50, y + 100, 80, 12, 700);
    }
    c.fillStyle = "#555";
    fit(c, "Date: ____________", x + 14, y + 100, 140, 10, 500, "left");
    fit(c, "M/s: ________________________________", x + 14, y + 120, w - 28, 10, 500, "left");
    // The table.
    const top = y + 136;
    c.strokeStyle = "#9AA0A6";
    c.lineWidth = 1;
    c.strokeRect(x + 12, top, w - 24, 150);
    c.fillStyle = "#EEF0F2";
    c.fillRect(x + 12, top, w - 24, 18);
    const cols = [x + 12, x + 40, x + 170, x + 205, x + w - 12];
    cols.slice(1, -1).forEach((cx) => {
      c.beginPath();
      c.moveTo(cx, top);
      c.lineTo(cx, top + 150);
      c.stroke();
    });
    c.fillStyle = "#333";
    ["No.", "Description", "Qty", "Amount"].forEach((head, i) => fit(c, head, (cols[i] + cols[i + 1]) / 2, top + 9, cols[i + 1] - cols[i] - 4, 9, 700));
    for (let r = 1; r < 7; r++) {
      c.strokeStyle = "#E1E3E6";
      c.beginPath();
      c.moveTo(x + 12, top + 18 + r * 19);
      c.lineTo(x + w - 12, top + 18 + r * 19);
      c.stroke();
    }
    c.fillStyle = "#333";
    fit(c, "Total QAR ________", x + w - 16, top + 166, 140, 10, 700, "right");
    fit(c, "Signature ________", x + 14, y + h - 18, 120, 9, 500, "left");
  },

  businesscard: (c, o) => {
    const round = /Rounded/.test(o.choices.finish || "") ? 14 : 3;
    const foil = /foil/.test(o.choices.finish || "") ? "#C8A464" : null;
    const light = /^#(f|e|d)/i.test(o.colour);
    // Back, behind and turned.
    c.save();
    c.translate(225, 150);
    c.rotate(-0.12);
    shadow(c);
    c.fillStyle = o.colour;
    c.beginPath();
    c.roundRect(-140, -82, 280, 164, round);
    c.fill();
    shadow(c, false);
    if (!logo(c, o.image, -60, -48, 120, 70)) mark(c, 0, -14, 30, light ? "#1F1D24" : "rgba(255,255,255,.25)");
    c.fillStyle = foil || (light ? "#1F1D24" : "#FFFFFF");
    fit(c, name(o), 0, 48, 230, 17, 700);
    c.restore();
    // Front.
    c.save();
    c.translate(185, 262);
    c.rotate(0.05);
    shadow(c);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.roundRect(-140, -82, 280, 164, round);
    c.fill();
    shadow(c, false);
    c.fillStyle = o.colour;
    c.fillRect(-140 + (round > 5 ? 0 : 0), 58, 280, 6);
    if (!logo(c, o.image, -126, -68, 56, 50)) mark(c, -98, -43, 22, o.colour);
    c.fillStyle = foil || "#1F1D24";
    fit(c, name(o, "Your Name"), -60, -52, 190, 16, 700, "left");
    c.fillStyle = "#6B6E75";
    fit(c, second(o, "Job title"), -60, -32, 190, 11, 500, "left");
    c.fillStyle = "#3A3D44";
    ["+974 0000 0000", "name@company.qa", "Doha, Qatar"].forEach((l, i) => fit(c, l, -126, 4 + i * 17, 250, 10, 500, "left"));
    c.restore();
  },

  letterhead: (c, o) => {
    shadow(c);
    c.fillStyle = "#FFFFFF";
    c.fillRect(92, 18, 216, 306);
    shadow(c, false);
    if (!logo(c, o.image, 104, 30, 48, 40)) mark(c, 126, 50, 18, o.colour);
    c.fillStyle = o.colour;
    fit(c, name(o), 160, 44, 136, 14, 700, "left");
    c.fillStyle = "#777";
    fit(c, second(o, "Doha, Qatar · +974 0000 0000"), 160, 60, 136, 8, 500, "left");
    c.fillStyle = o.colour;
    c.fillRect(104, 80, 192, 2);
    lines(c, 108, 104, 180, 4, 14);
    lines(c, 108, 176, 180, 6, 14);
    c.fillStyle = o.colour;
    c.fillRect(92, 304, 216, 20);
    c.fillStyle = "#FFFFFF";
    fit(c, "www.company.qa · info@company.qa", 200, 314, 200, 8, 500);
  },

  envelope: (c, o) => {
    const [x, y, w, h] = [40, 110, 320, 170];
    shadow(c);
    c.fillStyle = "#FAFAF7";
    c.fillRect(x, y, w, h);
    shadow(c, false);
    c.strokeStyle = "#E4E3DD";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w / 2, y + 70);
    c.lineTo(x + w, y);
    c.stroke();
    if (!logo(c, o.image, x + 14, y + 92, 52, 40)) mark(c, x + 38, y + 112, 16, o.colour);
    c.fillStyle = o.colour;
    fit(c, name(o), x + 74, y + 104, 160, 12, 700, "left");
    c.fillStyle = "#888";
    fit(c, second(o, "P.O. Box 0000, Doha"), x + 74, y + 120, 160, 8, 500, "left");
    if (/With window/.test(o.choices.window || "")) {
      c.fillStyle = "rgba(190,210,225,.45)";
      c.strokeStyle = "#C9D3DB";
      c.beginPath();
      c.roundRect(x + 180, y + 96, 120, 50, 6);
      c.fill();
      c.stroke();
    }
    c.fillStyle = o.colour;
    c.fillRect(x, y + h - 8, w, 8);
  },

  idcard: (c, o) => {
    c.strokeStyle = o.colour;
    c.lineWidth = 12;
    c.beginPath();
    c.moveTo(150, 0);
    c.lineTo(190, 92);
    c.moveTo(250, 0);
    c.lineTo(210, 92);
    c.stroke();
    c.fillStyle = "#B9BEC4";
    c.fillRect(186, 84, 28, 22);
    shadow(c);
    c.fillStyle = "#FFFFFF";
    c.beginPath();
    c.roundRect(120, 100, 160, 250, 12);
    c.fill();
    shadow(c, false);
    c.fillStyle = o.colour;
    c.beginPath();
    c.roundRect(120, 100, 160, 64, [12, 12, 0, 0]);
    c.fill();
    c.fillStyle = "#FFFFFF";
    fit(c, name(o, "Company"), 200, 132, 140, 14, 700);
    c.fillStyle = "#E7E9EC";
    c.fillRect(160, 176, 80, 92);
    if (o.image) {
      const k = Math.max(80 / o.image.width, 92 / o.image.height);
      c.save();
      c.beginPath();
      c.rect(160, 176, 80, 92);
      c.clip();
      c.drawImage(o.image, 200 - (o.image.width * k) / 2, 222 - (o.image.height * k) / 2, o.image.width * k, o.image.height * k);
      c.restore();
    } else {
      c.fillStyle = "#C3C7CC";
      c.beginPath();
      c.arc(200, 208, 18, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(200, 262, 32, 24, 0, Math.PI, 0);
      c.fill();
    }
    c.fillStyle = "#1F1D24";
    fit(c, second(o, "Staff Name"), 200, 288, 140, 14, 700);
    c.fillStyle = "#6B6E75";
    fit(c, "ID 000123", 200, 308, 140, 10, 500);
    c.fillStyle = o.colour;
    c.fillRect(120, 334, 160, 16);
  },

  invitation: (c, o) => {
    const gold = /Gold/.test(o.choices.finish || "") ? "#B8924A" : o.colour;
    shadow(c);
    c.fillStyle = "#FFFDF7";
    c.fillRect(85, 30, 230, 320);
    shadow(c, false);
    c.strokeStyle = gold;
    c.lineWidth = 2;
    c.strokeRect(97, 42, 206, 296);
    c.lineWidth = 1;
    c.strokeRect(103, 48, 194, 284);
    for (const [cx, cy] of [[103, 48], [297, 48], [103, 332], [297, 332]]) {
      c.fillStyle = gold;
      c.beginPath();
      c.arc(cx, cy, 6, 0, Math.PI * 2);
      c.fill();
    }
    if (!logo(c, o.image, 160, 64, 80, 70)) {
      c.fillStyle = gold;
      fit(c, "❦", 200, 98, 80, 40, 400);
    }
    c.fillStyle = "#6B6E75";
    fit(c, "You are invited to the", 200, 156, 180, 11, 500);
    c.fillStyle = gold;
    fit(c, o.choices.for || "Wedding", 200, 180, 180, 22, 700);
    c.fillStyle = "#1F1D24";
    fit(c, name(o, "Ahmed & Fatima"), 200, 222, 180, 17, 700);
    c.fillStyle = "#6B6E75";
    fit(c, second(o, "Thursday, 7:00 PM · Doha"), 200, 252, 180, 10, 500);
    lines(c, 140, 284, 120, 2, 12, "#E8E1CF");
  },

  sticker: (c, o) => {
    c.fillStyle = "#F7F7F5";
    shadow(c);
    c.fillRect(50, 40, 300, 320);
    shadow(c, false);
    const round = !/Square/.test(o.choices.shape || "");
    const light = /^#(f|e|d)/i.test(o.colour);
    for (const [cx, cy, r] of [[145, 140, 72], [265, 140, 46], [265, 248, 46], [145, 270, 46]]) {
      c.fillStyle = o.colour;
      shadow(c);
      c.beginPath();
      if (round) c.arc(cx, cy, r, 0, Math.PI * 2);
      else c.roundRect(cx - r, cy - r, r * 2, r * 2, 8);
      c.fill();
      shadow(c, false);
      if (!logo(c, o.image, cx - r * 0.6, cy - r * 0.62, r * 1.2, r * 0.8)) mark(c, cx, cy - r * 0.2, r * 0.32, light ? "#1F1D24" : "rgba(255,255,255,.3)");
      c.fillStyle = light ? "#1F1D24" : "#FFFFFF";
      fit(c, name(o, "Brand"), cx, cy + r * 0.48, r * 1.5, r * 0.26, 700);
    }
  },

  rollup: (c, o) => {
    c.fillStyle = "#9CA3AA";
    c.beginPath();
    c.roundRect(110, 352, 180, 18, 6);
    c.fill();
    shadow(c);
    c.fillStyle = "#FFFFFF";
    c.fillRect(124, 22, 152, 332);
    shadow(c, false);
    c.fillStyle = o.colour;
    c.fillRect(124, 22, 152, 96);
    const light = /^#(f|e|d)/i.test(o.colour);
    if (!logo(c, o.image, 140, 32, 120, 46)) mark(c, 200, 55, 20, light ? "#1F1D24" : "rgba(255,255,255,.3)");
    c.fillStyle = light ? "#1F1D24" : "#FFFFFF";
    fit(c, name(o), 200, 98, 136, 15, 800);
    c.fillStyle = "#1F1D24";
    fit(c, second(o, "Your message here"), 200, 150, 136, 13, 700);
    lines(c, 140, 178, 120, 5, 16);
    c.fillStyle = o.colour;
    c.fillRect(124, 300, 152, 54);
    c.fillStyle = light ? "#1F1D24" : "#FFFFFF";
    fit(c, "+974 0000 0000", 200, 327, 130, 12, 700);
  },

  signboard: (c, o) => {
    // A shop front with the sign above the door.
    c.fillStyle = "#D8D2C6";
    c.fillRect(30, 60, 340, 310);
    shadow(c);
    c.fillStyle = o.colour;
    c.fillRect(40, 70, 320, 90);
    shadow(c, false);
    const light = /^#(f|e|d)/i.test(o.colour);
    const lit = /light|LED/.test(o.choices.type || "");
    if (lit) {
      c.shadowColor = "rgba(255,255,220,.9)";
      c.shadowBlur = 12;
    }
    if (!logo(c, o.image, 52, 82, 70, 66)) mark(c, 86, 115, 26, light ? "#1F1D24" : "rgba(255,255,255,.3)");
    c.fillStyle = light ? "#1F1D24" : "#FFFFFF";
    fit(c, name(o, "Shop Name"), 236, 104, 220, 28, 800);
    fit(c, second(o, "Doha, Qatar"), 236, 138, 220, 14, 600);
    c.shadowBlur = 0;
    c.shadowColor = "transparent";
    c.fillStyle = "#AFC4CF";
    c.fillRect(60, 180, 130, 180);
    c.fillRect(210, 180, 130, 180);
    c.fillStyle = "rgba(255,255,255,.35)";
    c.fillRect(70, 190, 18, 160);
    c.fillRect(220, 190, 18, 160);
  },

  certificate: (c, o) => {
    shadow(c);
    c.fillStyle = "#FFFDF8";
    c.fillRect(30, 70, 340, 250);
    shadow(c, false);
    c.strokeStyle = o.colour;
    c.lineWidth = 6;
    c.strokeRect(42, 82, 316, 226);
    c.lineWidth = 1;
    c.strokeRect(52, 92, 296, 206);
    if (!logo(c, o.image, 170, 100, 60, 40)) mark(c, 200, 120, 16, o.colour);
    c.fillStyle = o.colour;
    fit(c, "CERTIFICATE", 200, 158, 260, 24, 800);
    c.fillStyle = "#6B6E75";
    fit(c, "is presented to", 200, 184, 200, 10, 500);
    c.fillStyle = "#1F1D24";
    fit(c, name(o, "Recipient Name"), 200, 212, 260, 20, 700);
    c.fillStyle = "#6B6E75";
    fit(c, second(o, "for outstanding work"), 200, 238, 240, 10, 500);
    lines(c, 80, 276, 90, 1, 0, "#9AA0A6");
    lines(c, 230, 276, 90, 1, 0, "#9AA0A6");
    c.fillStyle = "#C8A464";
    c.beginPath();
    c.arc(200, 280, 16, 0, Math.PI * 2);
    c.fill();
  },

  flyer: (c, o) => {
    const fold = /fold/i.test(o.choices.fold || "") && !/One/.test(o.choices.fold);
    if (fold) {
      // A tri-fold brochure, opened.
      [0, 1, 2].forEach((i) => {
        c.fillStyle = i === 1 ? "#F4F5F7" : "#FFFFFF";
        shadow(c, i === 0);
        c.fillRect(40 + i * 107, 70, 107, 250);
      });
      shadow(c, false);
      c.fillStyle = o.colour;
      c.fillRect(254, 70, 106, 250);
      const light = /^#(f|e|d)/i.test(o.colour);
      if (!logo(c, o.image, 266, 100, 82, 70)) mark(c, 307, 135, 22, light ? "#1F1D24" : "rgba(255,255,255,.3)");
      c.fillStyle = light ? "#1F1D24" : "#FFFFFF";
      fit(c, name(o), 307, 200, 90, 14, 800);
      fit(c, second(o, "Our services"), 307, 222, 90, 9, 500);
      lines(c, 52, 100, 82, 9, 16);
      lines(c, 159, 100, 82, 9, 16);
      return;
    }
    shadow(c);
    c.fillStyle = "#FFFFFF";
    c.fillRect(92, 20, 216, 306);
    shadow(c, false);
    c.fillStyle = o.colour;
    c.fillRect(92, 20, 216, 130);
    if (o.image) {
      c.save();
      c.beginPath();
      c.rect(92, 20, 216, 130);
      c.clip();
      const k = Math.max(216 / o.image.width, 130 / o.image.height);
      c.drawImage(o.image, 200 - (o.image.width * k) / 2, 85 - (o.image.height * k) / 2, o.image.width * k, o.image.height * k);
      c.restore();
    }
    c.fillStyle = "#1F1D24";
    fit(c, name(o), 200, 176, 190, 20, 800);
    c.fillStyle = o.colour;
    fit(c, second(o, "Special offer this month"), 200, 202, 190, 11, 600);
    lines(c, 110, 222, 180, 5, 14);
    c.fillStyle = o.colour;
    c.beginPath();
    c.roundRect(140, 296, 120, 20, 10);
    c.fill();
    c.fillStyle = "#FFFFFF";
    fit(c, "+974 0000 0000", 200, 306, 110, 9, 700);
  },

  notebook: (c, o) => {
    shadow(c);
    c.fillStyle = o.colour;
    c.beginPath();
    c.roundRect(105, 30, 200, 300, [4, 14, 14, 4]);
    c.fill();
    shadow(c, false);
    c.fillStyle = "rgba(0,0,0,.18)";
    c.fillRect(105, 30, 16, 300);
    c.fillStyle = "#FFFFFF";
    c.fillRect(290, 60, 6, 240);
    const light = /^#(f|e|d)/i.test(o.colour);
    if (!logo(c, o.image, 150, 110, 120, 80)) mark(c, 210, 150, 30, light ? "#1F1D24" : "rgba(255,255,255,.3)");
    c.fillStyle = light ? "#1F1D24" : "#FFFFFF";
    fit(c, name(o), 210, 222, 150, 16, 700);
    fit(c, second(o, "2027"), 210, 246, 150, 11, 500);
  },

  calendar: (c, o) => {
    const desk = /Desk/.test(o.choices.type || "");
    if (desk) {
      c.fillStyle = "#3A3A3A";
      c.beginPath();
      c.moveTo(80, 340);
      c.lineTo(110, 120);
      c.lineTo(290, 120);
      c.lineTo(320, 340);
      c.closePath();
      c.fill();
    }
    shadow(c);
    c.fillStyle = "#FFFFFF";
    c.fillRect(desk ? 100 : 90, desk ? 110 : 30, desk ? 200 : 220, desk ? 220 : 310);
    shadow(c, false);
    const [x, y, w] = desk ? [100, 110, 200] : [90, 30, 220];
    c.fillStyle = o.colour;
    c.fillRect(x, y, w, desk ? 70 : 130);
    if (o.image) {
      c.save();
      c.beginPath();
      c.rect(x, y, w, desk ? 70 : 130);
      c.clip();
      const h = desk ? 70 : 130;
      const k = Math.max(w / o.image.width, h / o.image.height);
      c.drawImage(o.image, x + w / 2 - (o.image.width * k) / 2, y + h / 2 - (o.image.height * k) / 2, o.image.width * k, o.image.height * k);
      c.restore();
    } else {
      c.fillStyle = "#FFFFFF";
      fit(c, name(o), x + w / 2, y + (desk ? 35 : 65), w - 30, 16, 700);
    }
    const top = y + (desk ? 82 : 142);
    c.fillStyle = "#1F1D24";
    fit(c, second(o, "JANUARY 2027"), x + w / 2, top + 6, w - 20, 11, 700);
    c.fillStyle = "#8A8F96";
    for (let r = 0; r < 5; r++)
      for (let d = 0; d < 7; d++) fit(c, String(r * 7 + d + 1 > 31 ? "" : r * 7 + d + 1), x + 18 + d * ((w - 36) / 6), top + 24 + r * (desk ? 22 : 30), 20, 9, 500);
  },
};
