import { itemPicture } from "../data/paths";

/** The studio picture of a product of the shops. The words beside it say what it is. */
const ItemPicture = ({ item }) => (
  <img src={itemPicture(item.id)} alt="" width="320" height="320" loading="lazy" decoding="async" className="block w-full h-full object-cover rounded-t-xl transition-transform duration-300 motion-safe:group-hover:scale-105" />
);

export default ItemPicture;
