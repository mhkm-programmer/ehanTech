import { useRef } from "react";
import { flatKey, same } from "./layers";

/**
 * The layer as it was when its look last changed. Moving it on the photo gives
 * the same object, so pictures and models made from it are not made again.
 */
export const useShape = (layer) => {
  const ref = useRef(layer);
  if (ref.current !== layer && !same(flatKey(ref.current), flatKey(layer))) ref.current = layer;
  return ref.current;
};
