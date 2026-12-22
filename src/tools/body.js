// Finds the face, neck and shoulders in a photo, on the visitor's device, so clothes
// can be tailored to them and the head placed straight in the frame.

import { headOf } from "./cutout";

const FOLDER = "/person-pose/";
let finder = null;
const loadFinder = () =>
  (finder ||= (async () => {
    await new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `${FOLDER}pose.js`;
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    const found = new window.Pose({ locateFile: (file) => FOLDER + file });
    found.setOptions({ modelComplexity: 0, staticImageMode: true, enableSegmentation: false, smoothLandmarks: false, minDetectionConfidence: 0.4 });
    await found.initialize();
    return found;
  })().catch((error) => { finder = null; throw error; }));

const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
const middle = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Where along the shoulder the clothes are fitted, in half shoulder widths, and the usual height there. */
export const alongShoulder = [0.55, 0.75, 0.95, 1.13];
export const usualHeight = [-0.13, -0.07, 0.0, 0.1];

const readMask = (mask) => {
  const w = Math.min(mask.width, 400);
  const k = w / mask.width;
  const h = Math.max(1, Math.round(mask.height * k));
  const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const c = canvas.getContext("2d", { willReadFrequently: true });
  c.drawImage(mask, 0, 0, w, h);
  const { data } = c.getImageData(0, 0, w, h);
  return ([x, y]) => {
    const [px, py] = [Math.round(x * k), Math.round(y * k)];
    return px >= 0 && py >= 0 && px < w && py < h && data[(py * w + px) * 4 + 3] > 128;
  };
};

/**
 * The person cut out, without the collar and shoulders of their own clothes. Long
 * hair and skin beside the neck stay. A high
 * collar on the neck itself is painted over in the colour of the skin.
 */
const withoutCollar = (photo, mask, { place, neck, above, face }) => {
  const out = Object.assign(document.createElement("canvas"), { width: photo.width, height: photo.height });
  const c = out.getContext("2d", { willReadFrequently: true });
  c.drawImage(photo, 0, 0);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(mask, 0, 0, out.width, out.height);
  const k = Math.min(1, 600 / Math.max(photo.width, photo.height));
  const small = Object.assign(document.createElement("canvas"), { width: Math.round(photo.width * k), height: Math.round(photo.height * k) });
  const s = small.getContext("2d", { willReadFrequently: true });
  s.drawImage(photo, 0, 0, small.width, small.height);
  const { data } = s.getImageData(0, 0, small.width, small.height);
  const { width: w, height: h } = small;
  const colourAt = ([x, y]) => {
    const i = (clamp(Math.round(y * k), 0, h - 1) * w + clamp(Math.round(x * k), 0, w - 1)) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const mean = (points) => points.map(colourAt).reduce((a, v) => a.map((n, i) => n + v[i] / points.length), [0, 0, 0]);
  const skin = mean([[face.x - face.rx * 0.45, face.y + face.ry * 0.1], [face.x + face.rx * 0.45, face.y + face.ry * 0.1], [face.x, face.y]]);
  const light = (v) => v[0] * 0.3 + v[1] * 0.59 + v[2] * 0.11;
  // Skin in shadow keeps its tint, so tints are compared apart from brightness.
  const tint = (v) => { const sum = v[0] + v[1] + v[2] + 1; return [v[0] / sum, v[1] / sum]; };
  const near = (v, of, tints, lights) => Math.hypot(tint(v)[0] - tint(of)[0], tint(v)[1] - tint(of)[1]) < tints && Math.abs(light(v) - light(of)) < lights;
  const cut = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const g = cut.getContext("2d");
  const gone = g.createImageData(w, h);
  const corners = [[-2.2, -above], [2.2, -above], [2.2, 0.3], [-2.2, 0.3]].map(([x, y]) => place(x, y));
  const [x0, x1] = [Math.min(...corners.map((p) => p[0])), Math.max(...corners.map((p) => p[0]))].map((v) => clamp(Math.round(v * k), 0, w - 1));
  const [y0, y1] = [Math.min(...corners.map((p) => p[1])), Math.max(...corners.map((p) => p[1]))].map((v) => clamp(Math.round(v * k), 0, h - 1));
  const [origin, right, down] = [place(0, 0), place(1, 0), place(0, 1)];
  const [ax, ay] = [[right[0] - origin[0], right[1] - origin[1]], [down[0] - origin[0], down[1] - origin[1]]];
  const uu = ax[0] ** 2 + ax[1] ** 2;
  // Only long hair comes down to the shoulders: look for it beside the jaw.
  const solid = readMask(mask);
  const long = [-1, 1].map((side) => {
    let n = 0;
    for (const across of [0.12, 0.2, 0.28]) for (const up of [0.0, 0.08]) {
      const p = place(side * (Math.max(neck, (face.rx * 0.92) / Math.sqrt(uu)) + across), -above * 0.9 - up);
      if (solid(p)) n++;
    }
    return n > 3;
  });
  const patch = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const patched = g.createImageData(w, h);
  let [neckSize, covered] = [0, 0];
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const [dx, dy] = [x / k - origin[0], y / k - origin[1]];
      const aside = (dx * ax[0] + dy * ax[1]) / uu;
      const across = Math.abs(aside);
      const deep = (dx * ay[0] + dy * ay[1]) / uu;
      const i = (y * w + x) * 4;
      const v = [data[i], data[i + 1], data[i + 2]];
      if (across < neck + 0.05) {
        if (deep < -above * 0.55 || deep > 0.1) continue;
        neckSize++;
        if (light(v) > 40 && !near(v, skin, 0.075, 150)) {
          // Darker towards the sides, as a neck is.
          const dim = 0.84 - 0.2 * (across / neck) ** 2;
          [0, 1, 2].forEach((n) => { patched.data[i + n] = skin[n] * dim; });
          patched.data[i + 3] = 255;
          covered++;
        }
        continue;
      }
      if (deep < -above * 0.85) continue;
      if (long[aside < 0 ? 0 : 1] || near(v, skin, 0.05, 110)) continue;
      gone.data[i + 3] = 255;
    }
  // Specks left between the pieces of cloth go too.
  const whole = Uint8Array.from({ length: w * h }, (_, i) => gone.data[i * 4 + 3] && 1);
  for (let y = Math.max(y0, 5); y <= Math.min(y1, h - 6); y++)
    for (let x = Math.max(x0, 5); x <= Math.min(x1, w - 6); x++) {
      if (whole[y * w + x]) continue;
      let n = 0;
      for (const [a, b] of [[-5, 0], [5, 0], [0, -5], [0, 5], [-4, -4], [4, 4], [-4, 4], [4, -4]]) n += whole[(y + b) * w + x + a];
      if (n > 4) gone.data[(y * w + x) * 4 + 3] = 255;
    }
  g.putImageData(gone, 0, 0);
  if (covered > neckSize * 0.2) patch.getContext("2d").putImageData(patched, 0, 0);
  c.globalCompositeOperation = "source-atop";
  c.imageSmoothingQuality = "high";
  c.drawImage(patch, 0, 0, out.width, out.height);
  c.globalCompositeOperation = "destination-out";
  c.imageSmoothingQuality = "high";
  c.drawImage(cut, 0, 0, out.width, out.height);
  return out;
};

/**
 * The person's frame, in the photo's pixels:
 *   o      the base of the neck, u half the shoulder width, angle the slope of the shoulders
 *   neck   half the neck's width, chin its distance above o, rise the shoulder heights
 *          [left, right], all in u
 *   head   { chin, crown, tilt }, face { x, y, rx, ry }
 *   bare   the person cut out without their own collar and shoulders
 * Null when no face is found.
 */
export async function findBody(photo, mask) {
  const found = await loadFinder();
  found.reset(); // or it looks where the last photo's person was
  const scale = Math.min(1, 640 / Math.max(photo.width, photo.height));
  const small = Object.assign(document.createElement("canvas"), { width: Math.round(photo.width * scale), height: Math.round(photo.height * scale) });
  small.getContext("2d").drawImage(photo, 0, 0, small.width, small.height);
  const marks = await new Promise((resolve, reject) => {
    found.onResults(({ poseLandmarks }) => resolve(poseLandmarks || null));
    found.send({ image: small }).catch(reject);
  });
  if (!marks) return null;
  const at = (i) => [marks[i].x * photo.width, marks[i].y * photo.height];
  // The person's own right is on the left of the picture.
  const [eyeL, eyeR, earL, earR] = [at(5), at(2), at(8), at(7)];
  const [eyes, mouth, shoulders] = [middle(eyeL, eyeR), middle(at(10), at(9)), middle(at(12), at(11))];
  if (eyeR[0] <= eyeL[0] || mouth[1] <= eyes[1]) return null; // upside down, or seen from behind
  const tilt = Math.atan2(eyeR[1] - eyeL[1], eyeR[0] - eyeL[0]);
  const down = [-Math.sin(tilt), Math.cos(tilt)];
  // The chin is about two thirds as far below the mouth as the mouth is below the eyes.
  const long = apart(eyes, mouth);
  const wide = Math.max(apart(earL, earR), apart(eyeL, eyeR) * 1.9);
  const chin = [mouth[0] + down[0] * long * 0.72, mouth[1] + down[1] * long * 0.72];

  // Shoulders out of the picture are worked out from the face.
  const seen = Math.min(marks[11].visibility ?? 1, marks[12].visibility ?? 1) > 0.3;
  const [left, right] = [at(12), at(11)];
  let u = apart(left, right) / 2;
  let angle = Math.atan2(right[1] - left[1], right[0] - left[0]);
  let base = shoulders;
  if (!seen || right[0] <= left[0] || u < wide * 0.75 || u > wide * 2.2) {
    u = clamp(u, wide * 1.05, wide * 1.35);
    angle = 0;
    base = [chin[0], chin[1] + u * 0.62];
  }
  angle = clamp(angle, -0.3, 0.3);
  const [ax, ay] = [[Math.cos(angle), Math.sin(angle)], [-Math.sin(angle), Math.cos(angle)]];
  let o = [base[0] - ay[0] * u * 0.26, base[1] - ay[1] * u * 0.26];
  // Shoulders raised to the ears would put the collar on the chin.
  const room = (o[0] - chin[0]) * ay[0] + (o[1] - chin[1]) * ay[1];
  if (room < u * 0.2) o = [o[0] + ay[0] * (u * 0.2 - room), o[1] + ay[1] * (u * 0.2 - room)];
  const above = Math.max(room, u * 0.2) / u;
  // The neck is under the chin more than midway between the shoulders.
  const aside = (chin[0] - o[0]) * ax[0] + (chin[1] - o[1]) * ax[1];
  o = [o[0] + ax[0] * aside * 0.45, o[1] + ax[1] * aside * 0.45];

  const place = (x, y) => [o[0] + (ax[0] * x + ay[0] * y) * u, o[1] + (ax[1] * x + ay[1] * y) * u];
  const usual = (wide * 0.37) / u;
  let neck = usual;
  let rise = [usualHeight.map(() => 0), usualHeight.map(() => 0)];
  if (mask) {
    const solid = readMask(mask);
    const widths = [0.2, 0.35, 0.5].map((part) => {
      let n = 0;
      for (const side of [-1, 1]) for (let x = 0; x < 0.9 && solid(place(side * x, -above * part)); x += 0.01) n += 0.005;
      return n;
    });
    // Hair or a collar beside the neck makes it look wider than it is.
    neck = clamp(Math.min(...widths), usual * 0.86, usual * 1.18);
    rise = [-1, 1].map((side) =>
      alongShoulder.map((x, i) => {
        let y = -0.5;
        while (y < 0.5 && !solid(place(side * x, usualHeight[i] + y))) y += 0.01;
        return y > 0.45 || y < -0.35 ? 0 : clamp(y, -0.15, 0.09);
      }),
    );
  }
  const outline = mask && headOf(mask);
  const guess = wide * 1.42;
  const tall = outline ? clamp(chin[1] - outline.top, guess * 0.85, guess * 1.35) : guess * 1.05;
  const crown = [chin[0] - down[0] * tall, chin[1] - down[1] * tall];
  const face = { x: eyes[0] + down[0] * long * 0.28, y: eyes[1] + down[1] * long * 0.28, rx: wide * 0.5, ry: long * 1.5 };
  return {
    o, u, angle, neck, chin: above, rise, face,
    head: { chin, crown, tilt },
    bare: mask ? withoutCollar(photo, mask, { place, neck, above, face }) : null,
  };
}

/** The same frame after the photo is drawn with `m`, a DOMMatrix that keeps its shape. */
export const moveBody = (body, m) => {
  const size = Math.hypot(m.a, m.b);
  const turn = Math.atan2(m.b, m.a);
  const to = ([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
  const [x, y] = to([body.face.x, body.face.y]);
  return { ...body, o: to(body.o), u: body.u * size, angle: body.angle + turn, face: { x, y, rx: body.face.rx * size, ry: body.face.ry * size, tilt: body.head.tilt + turn } };
};

/** A frame for when nobody was found: shoulders under the head guide. */
export const guessBody = (W, H, head) => {
  const u = Math.max(head.rx * 1.75, W * 0.36);
  return {
    o: [head.x, head.y + head.ry + u * 0.3], u, angle: 0, neck: (head.rx * 0.66) / u, chin: 0.3, rise: [[0, 0, 0, 0], [0, 0, 0, 0]],
    face: { x: head.x, y: head.y + head.ry * 0.2, rx: head.rx * 0.85, ry: head.ry * 0.78, tilt: 0 },
  };
};
