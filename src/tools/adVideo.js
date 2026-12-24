// Puts pictures and clips together into one video ad with words, voice and music.
// Everything is drawn on a canvas and recorded on this device; nothing is uploaded.

import { FONT } from "./paint";

export const shapes = [
  ["story", ["TikTok, Snapchat, Reels (tall)", "تيك توك وسناب وريلز (طولي)"], 720, 1280],
  ["post", ["Instagram and Facebook post (square)", "منشور إنستغرام وفيسبوك (مربع)"], 1080, 1080],
  ["wide", ["YouTube and website (wide)", "يوتيوب والموقع (عريض)"], 1280, 720],
];

const END = 2.8; // seconds of the closing card
const FADE = 0.45;

const types = ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"];
const typeHere = () => typeof MediaRecorder !== "undefined" && types.find((type) => MediaRecorder.isTypeSupported(type));
export const canRecordAd = () => Boolean(typeHere() && HTMLCanvasElement.prototype.captureStream);

/** Voices one after the other: [{ buffer, at }] and where the last one ends. */
export const placeVoices = (voices) => {
  let at = 0.4;
  const placed = voices.filter(Boolean).map((buffer) => {
    const from = at;
    at += buffer.duration + 0.5;
    return { buffer, at: from };
  });
  return { placed, until: placed.length ? at : 0 };
};

/** When each clip starts and how long it stays. Pictures stay longer when the voice needs more time. */
export function planAd(clips, voiceUntil = 0) {
  const own = clips.map((clip) => clip.seconds);
  const sum = own.reduce((a, b) => a + b, 0);
  const missing = Math.max(0, voiceUntil - sum - END * 0.6);
  const pictures = clips.filter((clip) => clip.kind === "picture").length;
  let at = 0;
  const scenes = clips.map((clip, i) => {
    const more = pictures ? (clip.kind === "picture" ? missing / pictures : 0) : missing / clips.length;
    const scene = { clip, from: at, length: own[i] + more };
    at += scene.length;
    return scene;
  });
  return { scenes, end: at, total: at + END };
}

const isRtl = (text) => /[\u0600-\u06FF]/.test(text);
const ease = (p) => 1 - (1 - Math.min(Math.max(p, 0), 1)) ** 3;
const sizeOf = (media) => [media.videoWidth || media.width, media.videoHeight || media.height];

const wrap = (c, text, width) => text.split("\n").flatMap((line) => {
  const rows = [];
  let row = "";
  for (const word of line.split(/\s+/).filter(Boolean)) {
    const next = row ? `${row} ${word}` : word;
    if (row && c.measureText(next).width > width) { rows.push(row); row = word; } else row = next;
  }
  return row ? [...rows, row] : rows;
});

/** Centred words in at most `most` rows, made smaller until they fit. Gives back their height. */
const words = (c, text, x, y, width, px, color, { weight = 700, most = 3 } = {}) => {
  let size = px;
  let rows = [];
  for (; size > 14; size -= 2) {
    c.font = `${weight} ${size}px ${FONT}`;
    rows = wrap(c, text, width);
    if (rows.length <= most && rows.every((row) => c.measureText(row).width <= width)) break;
  }
  c.fillStyle = color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  rows.slice(0, most).forEach((row, i) => {
    c.direction = isRtl(row) ? "rtl" : "ltr";
    c.fillText(row, x, y + size * 1.3 * (i + 0.5));
  });
  return Math.min(rows.length, most) * size * 1.3;
};

const sources = new WeakMap(); // the sound of each clip, see playAd
const tiny = document.createElement("canvas");

/** A picture or clip moving slowly inside the frame. `fill` crops it, otherwise all of it shows. */
const drawMedia = (c, media, W, H, p, i, fill) => {
  const [w, h] = sizeOf(media);
  if (!w || !h) return;
  const cover = Math.max(W / w, H / h);
  if (!fill) {
    // A soft copy behind, made by drawing it very small and then large.
    [tiny.width, tiny.height] = [24, Math.max(2, Math.round((24 * H) / W))];
    const s = Math.max(tiny.width / w, tiny.height / h);
    tiny.getContext("2d").drawImage(media, (tiny.width - w * s) / 2, (tiny.height - h * s) / 2, w * s, h * s);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = "high";
    c.drawImage(tiny, 0, 0, W, H);
    c.fillStyle = "rgba(0,0,0,.28)";
    c.fillRect(0, 0, W, H);
  }
  const base = fill ? cover : Math.min(W / w, H / h);
  const k = base * (fill ? 1.02 + 0.1 * (i % 2 ? 1 - p : p) : 0.97 + 0.03 * p);
  const drift = fill ? ((i % 3) - 1) * (p - 0.5) * W * 0.02 : 0;
  c.drawImage(media, (W - w * k) / 2 + drift, (H - h * k) / 2, w * k, h * k);
};

/**
 * Draws the ad at `time` seconds. look = { fill, colours: [background, second, accent, ink],
 * offer, name, phone, cta, logo, title }.
 */
export function drawAd(canvas, plan, look, time) {
  const c = canvas.getContext("2d", { alpha: false });
  const { width: W, height: H } = canvas;
  const u = Math.min(W, H);
  const [bg, bg2, accent, ink] = look.colours;
  c.globalAlpha = 1;
  c.fillStyle = bg2;
  c.fillRect(0, 0, W, H);

  const now = plan.scenes.findIndex((s) => time < s.from + s.length);
  const show = (i, at, alpha) => {
    const { clip, from, length } = plan.scenes[i];
    c.globalAlpha = alpha;
    drawMedia(c, clip.media, W, H, Math.min(Math.max((at - from) / length, 0), 1), i, look.fill);
    c.globalAlpha = 1;
  };
  const caption = (i) => {
    const { clip, from, length } = plan.scenes[i];
    if (!clip.caption) return;
    const enter = ease((time - from - 0.25) / 0.5) * (1 - ease((time - from - length + 0.3) / 0.3));
    if (enter <= 0) return;
    const px = u * 0.062;
    const wide = W * 0.8;
    c.font = `700 ${px}px ${FONT}`;
    const rows = Math.min(3, wrap(c, clip.caption, wide).length);
    const high = rows * px * 1.3 + px * 0.9;
    const y = H - high - H * (H > W ? 0.16 : 0.07) + (1 - enter) * u * 0.06;
    c.globalAlpha = enter;
    c.fillStyle = bg;
    c.beginPath();
    c.roundRect(W * 0.06, y, W * 0.88, high, u * 0.02);
    c.fill();
    c.fillStyle = accent;
    c.fillRect(isRtl(clip.caption) ? W * 0.94 - u * 0.012 : W * 0.06, y, u * 0.012, high);
    words(c, clip.caption, W / 2, y + px * 0.45, wide, px, ink);
    c.globalAlpha = 1;
  };
  const badge = (enter) => {
    if (!look.offer || enter <= 0) return;
    const px = u * 0.052 * (1 + 0.04 * Math.sin(time * 5));
    c.font = `800 ${px}px ${FONT}`;
    c.direction = isRtl(look.offer) ? "rtl" : "ltr";
    const wide = Math.min(c.measureText(look.offer).width + px * 1.8, W * 0.88);
    c.globalAlpha = enter;
    c.fillStyle = accent;
    c.beginPath();
    c.roundRect((W - wide) / 2, H * 0.09, wide, px * 2, px);
    c.fill();
    c.fillStyle = bg;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(look.offer, W / 2, H * 0.09 + px, wide - px);
    c.globalAlpha = 1;
  };

  if (now >= 0) {
    const into = time - plan.scenes[now].from;
    if (now > 0 && into < FADE) show(now - 1, plan.scenes[now].from, 1);
    show(now, time, now > 0 ? Math.min(into / FADE, 1) : 1);
    caption(now);
    badge(now === 0 ? ease((time - 0.5) / 0.4) : now === 1 ? 1 - ease((time - plan.scenes[1].from) / 0.3) : 0);
  } else {
    // The closing card: who to buy from, and how.
    const into = time - plan.end;
    const back = c.createLinearGradient(0, 0, W, H);
    back.addColorStop(0, bg);
    back.addColorStop(1, bg2);
    if (into < FADE && plan.scenes.length) show(plan.scenes.length - 1, plan.end, 1);
    c.globalAlpha = Math.min(into / FADE, 1);
    c.fillStyle = back;
    c.fillRect(0, 0, W, H);
    const lift = (delay) => { const p = ease((into - delay) / 0.5); c.globalAlpha = p; return (1 - p) * u * 0.05; };
    let y = H / 2 - u * 0.38;
    if (look.logo) {
      const [lw, lh] = sizeOf(look.logo);
      const k = Math.min((u * 0.5) / lw, (u * 0.2) / lh);
      const up = lift(0.1);
      c.drawImage(look.logo, (W - lw * k) / 2, y + up, lw * k, lh * k);
      y += u * 0.24;
    }
    y += words(c, look.name || look.title, W / 2, y + lift(0.15), W * 0.84, u * 0.12, ink, { weight: 800, most: 2 }) + u * 0.02;
    if (look.offer) y += words(c, look.offer, W / 2, y + lift(0.3), W * 0.84, u * 0.085, accent, { weight: 800, most: 2 }) + u * 0.03;
    const up = lift(0.45);
    const px = u * 0.06;
    c.font = `700 ${px}px ${FONT}`;
    c.direction = isRtl(look.cta) ? "rtl" : "ltr";
    const wide = c.measureText(look.cta).width + px * 2.4;
    c.fillStyle = accent;
    c.beginPath();
    c.roundRect((W - wide) / 2, y + up, wide, px * 2.2, px * 1.1);
    c.fill();
    c.fillStyle = bg;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(look.cta, W / 2, y + up + px * 1.1);
    y += px * 3;
    if (look.phone) words(c, `\u2066${look.phone}\u2069`, W / 2, y + lift(0.6), W * 0.84, u * 0.07, ink, { weight: 700, most: 1 });
    c.globalAlpha = 1;
  }
}

/**
 * Plays the ad on the canvas, and records it when `record` is set.
 * sound = { ctx, voices: [AudioBuffer], music: AudioBuffer or null, keep: use the clips' own sound }
 * Returns { done, stop }. `done` gives { blob, extension } when recorded, or null.
 */
export function playAd({ canvas, clips, look, sound, record, onProgress }) {
  const { ctx } = sound;
  const { placed, until } = placeVoices(sound.voices);
  const plan = planAd(clips, until);
  const out = ctx.createGain();
  const film = record ? ctx.createMediaStreamDestination() : null;
  out.connect(film || ctx.destination);
  const players = [];
  let stopped = false;

  const music = ctx.createGain();
  music.gain.value = placed.length ? 0.16 : 0.55;
  music.connect(out);
  const clipSound = ctx.createGain();
  clipSound.gain.value = !sound.keep ? 0 : placed.length ? 0.3 : 1;
  clipSound.connect(out);
  const videos = plan.scenes.filter(({ clip }) => clip.kind === "video");
  // The sound of a clip can be led through one context only, once.
  for (const { clip } of videos) {
    if (!sources.has(clip.media)) sources.set(clip.media, ctx.createMediaElementSource(clip.media));
    const source = sources.get(clip.media);
    source.disconnect();
    source.connect(clipSound);
    clip.media.pause();
    clip.media.currentTime = clip.start || 0;
  }

  const done = (async () => {
    try {
      await Promise.all([ctx.resume(), document.fonts.load(`700 40px ${FONT}`), document.fonts.load(`700 40px ${FONT}`, "عربي")]);
      drawAd(canvas, plan, look, 0);
      let recorder;
      let ended;
      const parts = [];
      const type = typeHere();
      if (record) {
        const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...film.stream.getAudioTracks()]);
        recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6e6, audioBitsPerSecond: 128000 });
        recorder.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
        ended = new Promise((resolve, reject) => { recorder.onstop = resolve; recorder.onerror = reject; });
        recorder.start(500);
      }
      const start = ctx.currentTime + 0.05;
      const play = (buffer, at, to, loop) => {
        const player = ctx.createBufferSource();
        Object.assign(player, { buffer, loop });
        player.connect(to);
        player.start(start + at);
        players.push(player);
      };
      placed.forEach(({ buffer, at }) => play(buffer, at, out, false));
      if (sound.music) {
        play(sound.music, 0, music, true);
        const level = music.gain.value;
        music.gain.setValueAtTime(level, start + plan.total - 1);
        music.gain.linearRampToValueAtTime(0, start + plan.total);
      }
      // Timed by the sound's own clock, so voice and pictures stay together.
      const started = new Set();
      await new Promise((resolve) => {
        const step = () => {
          const time = Math.max(0, ctx.currentTime - start);
          for (const scene of videos) {
            const on = time >= scene.from && time < scene.from + scene.length;
            if (on && !started.has(scene)) { started.add(scene); scene.clip.media.play().catch(() => {}); }
            if (!on && started.has(scene)) scene.clip.media.pause();
          }
          drawAd(canvas, plan, look, Math.min(time, plan.total - 0.001));
          onProgress?.(Math.min(time / plan.total, 1));
          if (time < plan.total && !stopped) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      });
      if (!recorder) return null;
      recorder.stop();
      await ended;
      if (stopped) return null;
      const kind = type.split(";")[0];
      return { blob: new Blob(parts, { type: kind }), extension: kind.split("/")[1] };
    } finally {
      players.forEach((player) => { try { player.stop(); } catch { /* it had not begun */ } });
      videos.forEach(({ clip }) => clip.media.pause());
      out.disconnect();
    }
  })();
  return { done, stop: () => { stopped = true; } };
}
