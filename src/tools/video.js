// Records a product, or a whole room, turning round in 3D. Made on this device.

import { createModelStage } from "./modelStage";
import { between, playModel } from "./modelMoves";
import { createStage } from "./stage3d";
import { FONT } from "./paint";
import { facesDown } from "./products";
import { site } from "../data/site";

const types = ["video/mp4;codecs=avc1.42E01F", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
const typeHere = () => typeof MediaRecorder !== "undefined" && types.find((type) => MediaRecorder.isTypeSupported(type));
export const canRecord = () => Boolean(typeHere() && HTMLCanvasElement.prototype.captureStream);

/**
 * Films a 3D scene with the title and detail written under it. `begin(host)` puts the scene
 * in the host and gives { canvas, frame(p), backdrop(), dispose() }, with p from 0 to 1.
 * Returns { done, stop }. `done` gives { blob, extension }, or null when stopped.
 */
export function film({ begin, title, detail, tall, seconds = 10, onProgress }) {
  const [W, H] = tall ? [1080, 1350] : [1280, 720];
  const strip = tall ? 190 : 120;
  const host = document.createElement("div");
  host.style.cssText = `position:fixed;left:-9999px;top:0;width:${W}px;height:${H - strip}px`;
  document.body.append(host);
  const picture = document.createElement("canvas");
  [picture.width, picture.height] = [W, H];
  const c = picture.getContext("2d", { alpha: false });
  let stopped = false;
  const done = (async () => {
    const show = begin(host);
    try {
      const rtl = document.documentElement.dir === "rtl";
      const write = (text, size, weight, color, y, atEnd) => {
        c.direction = rtl ? "rtl" : "ltr";
        c.textAlign = atEnd ? "end" : "start";
        c.font = `${weight} ${size}px ${FONT}`;
        c.fillStyle = color;
        c.fillText(text, rtl !== Boolean(atEnd) ? W - 40 : 40, y, atEnd ? W * 0.46 : W * 0.46);
      };
      const frame = (p) => {
        show.frame(p);
        c.fillStyle = show.backdrop();
        c.fillRect(0, 0, W, H);
        c.drawImage(show.canvas, 0, 0, W, H - strip);
        c.fillStyle = "#FFFFFF";
        c.fillRect(0, H - strip, W, strip);
        c.fillStyle = "#8A1538";
        c.fillRect(0, H - strip, W * p, 6);
        c.textBaseline = "alphabetic";
        write(title, 34, 700, "#1F1D24", H - strip + 58);
        write(detail, 24, 400, "#5B6168", H - strip + 94);
        write(site.shortName, 34, 700, "#8A1538", H - strip + 58, true);
        write(`\u2066${site.phoneDisplay}   ${site.domain}\u2069`, 24, 400, "#5B6168", H - strip + 94, true);
      };
      frame(0);
      const type = typeHere();
      const recorder = new MediaRecorder(picture.captureStream(30), { mimeType: type, videoBitsPerSecond: 6e6 });
      const parts = [];
      recorder.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
      const ended = new Promise((resolve, reject) => { recorder.onstop = resolve; recorder.onerror = reject; });
      recorder.start(500);
      const from = performance.now();
      await new Promise((resolve) => {
        const step = (now) => {
          const p = Math.min(Math.max(now - from, 0) / (seconds * 1000), 1);
          frame(p);
          onProgress?.(p);
          if (p < 1 && !stopped) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });
      recorder.stop();
      await ended;
      if (stopped) return null;
      const kind = type.split(";")[0];
      return { blob: new Blob(parts, { type: kind }), extension: kind.split("/")[1] };
    } finally {
      show.dispose();
      host.remove();
    }
  })();
  return { done, stop: () => { stopped = true; } };
}

/** Films a product layer, or a whole room: subject is a layer or { room: layers }. */
export const recordTurn = ({ subject, sketch, ...more }) => film({
  ...more,
  begin(host) {
    const stage = createStage(host, 1);
    stage.resize();
    const opens = stage.show(subject);
    stage.sketch(sketch);
    stage.rulers(false);
    return {
      canvas: stage.canvas,
      backdrop: stage.backdrop,
      dispose: stage.dispose,
      frame(p) {
        if (subject.room) {
          const swing = Math.sin(p * Math.PI * 2) * 0.75;
          stage.look([swing, 0.16 + 0.12 * Math.sin(p * Math.PI), 1], 1 - 0.14 * Math.sin(p * Math.PI));
        } else {
          const a = p * Math.PI * 2 + 0.5;
          stage.look([Math.sin(a), facesDown(subject) ? -0.5 : 0.3 + 0.12 * Math.sin(p * Math.PI * 2), Math.cos(a)]);
        }
        if (opens) stage.open(between(p, 0.62, 0.76) - between(p, 0.88, 0.99));
      },
    };
  },
});

/** Films a design of the 3D maker: subject is { parts, place, photo, move } (see modelMoves.js). */
export const recordModel = ({ subject, ...more }) => film({
  ...more,
  begin(host) {
    const stage = createModelStage(host, 1);
    stage.resize();
    const { frame, backdrop } = playModel(stage, subject);
    return { canvas: stage.canvas, backdrop: () => backdrop, dispose: stage.dispose, frame };
  },
});
