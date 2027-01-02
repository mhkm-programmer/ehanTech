// The painted surfaces of surfaces.js as textures for the 3D maker, made once each.

import * as THREE from "three";
import { tileOf } from "./surfaces";

const made = new Map();
/** { map, bump, cm } for a surface, or null for a plain one. */
export const surface = (name) => {
  const tile = tileOf(name);
  if (!tile) return null;
  if (!made.has(name)) {
    const { canvas, bump, cm } = tile;
    const texture = (colour) => {
      const t = new THREE.CanvasTexture(canvas);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      if (colour) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    made.set(name, { map: texture(true), bump: bump ? texture(false) : null, bumpScale: bump, cm });
  }
  return made.get(name);
};
