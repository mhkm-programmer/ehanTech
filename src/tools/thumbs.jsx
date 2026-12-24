import { useEffect, useRef } from "react";
import { products } from "./products";
import { drawFlat } from "./render";
import { styleDefaults } from "./layers";
import { useShape } from "./useShape";

const contain = (canvas, picture) => {
  const c = canvas.getContext("2d");
  const k = Math.min(canvas.width / picture.width, canvas.height / picture.height);
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.drawImage(picture, (canvas.width - picture.width * k) / 2, (canvas.height - picture.height * k) / 2, picture.width * k, picture.height * k);
};
/** A small drawing of a product, kept in proportion. `standard` shows its style at the usual size. */
export const Thumb = ({ layer, standard, className = "w-full h-auto" }) => {
  const ref = useRef(null);
  const shape = useShape(layer);
  useEffect(() => {
    const { name, style } = shape;
    const usual = standard && { ...styleDefaults(name, style), color: shape.color, grid: null, across: 1, up: 1, text: "", art: null };
    const l = { ...shape, ...usual };
    contain(ref.current, drawFlat(products[name], ...l.size, l, 260));
  }, [shape, standard]);
  return <canvas ref={ref} width="192" height="128" aria-hidden="true" className={className} />;
};
export const PictureThumb = ({ image, className }) => {
  const ref = useRef(null);
  useEffect(() => contain(ref.current, image), [image]);
  return <canvas ref={ref} width="192" height="128" aria-hidden="true" className={className} />;
};
