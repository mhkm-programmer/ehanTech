import { site } from "../../data/site";

// Keeps the number in left-to-right order inside Arabic text.
const Phone = () => <bdi dir="ltr" className="whitespace-nowrap">{site.phoneDisplay}</bdi>;

export default Phone;
