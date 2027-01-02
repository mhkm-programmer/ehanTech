import LegalPage from "./LegalPage";
import { terms } from "../../data/legal";

const Terms = () => <LegalPage sections={terms} other={{ to: "/privacy-policy", label: ["Privacy Policy", "سياسة الخصوصية"] }} />;

export default Terms;
