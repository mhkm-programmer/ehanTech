// The backgrounds of the product designer: photo-real rooms and outdoor places, made at the same
// angle as the drawn samples in products.js, so every product stands on the floor or the wall.
// The drawn one shows until the picture has arrived, and stays when it cannot be fetched.
// The pictures are in scripts/pages.pack, served at /photos/pages/place-<name>.webp.

import { useEffect, useState } from "react";
import { sampleScene } from "./products";

/** `drawn` is the sample with the same angle. */
export const scenes = [
  ["room", ["Living room", "غرفة معيشة"]],
  ["bedroom", ["Bedroom", "غرفة نوم"], "room"],
  ["majlis", ["Majlis", "مجلس"], "room"],
  ["kitchen", ["Kitchen", "مطبخ"], "room"],
  ["marblehall", ["Marble hall", "صالة رخام"], "room"],
  ["office", ["Office", "مكتب"], "room"],
  ["shop", ["Shop inside", "محل من الداخل"], "room"],
  ["window", ["Window", "نافذة"]],
  ["ceiling", ["Ceiling", "سقف"]],
  ["yard", ["Villa yard", "فناء فيلا"]],
  ["gate", ["Villa entrance", "مدخل فيلا"]],
  ["shopfront", ["Shop front", "واجهة محل"], "studio"],
  ["hall", ["Event hall", "قاعة فعاليات"]],
  ["studio", ["Plain", "سادة"]],
];
const drawnFor = Object.fromEntries(scenes.map(([name, , drawn]) => [name, drawn || name]));
/** Rooms seen straight on, with the wall in the same place. */
export const indoor = ["window", ...Object.keys(drawnFor).filter((name) => drawnFor[name] === "room")];
export const isScene = (name) => Object.hasOwn(drawnFor, name);
export const sceneFile = (name, small) => `/photos/pages/place-${name}${small ? "-s" : ""}.webp`;

const drawn = {};
const real = {};
const waiting = {};
export const sceneCanvas = (name) => real[name] || (drawn[name] ||= sampleScene(drawnFor[name] || "room"));

const load = (name) => (waiting[name] ||= new Promise((done, failed) => {
  const picture = new Image();
  picture.onload = () => {
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [1200, 800];
    canvas.getContext("2d").drawImage(picture, 0, 0, 1200, 800);
    real[name] = canvas;
    done(canvas);
  };
  picture.onerror = () => { delete waiting[name]; failed(new Error(`No picture for ${name}`)); };
  picture.src = sceneFile(name);
}));

/** The background, first as a drawing and then as a picture. */
export const useScene = (name) => {
  const [, arrived] = useState(null);
  useEffect(() => {
    let here = true;
    load(name).then(() => here && arrived(name), () => {}); // without the picture the drawing stays
    return () => { here = false; };
  }, [name]);
  return sceneCanvas(name);
};
