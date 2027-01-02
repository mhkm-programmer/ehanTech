import LegalPage from "./LegalPage";
import { privacy } from "../../data/legal";

const PrivacyPolicy = () => <LegalPage sections={privacy} other={{ to: "/terms", label: ["Terms & Conditions", "الشروط والأحكام"] }} />;

export default PrivacyPolicy;
