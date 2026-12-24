import { useNavigate } from "react-router-dom";
import { FaFileInvoice } from "react-icons/fa";
import { plainButton, remember } from "./ui";
import { t } from "../i18n";

/** Takes what was designed or worked out to a ready-written quotation. `items()` gives its lines. */
const QuotationButton = ({ items, className = plainButton }) => {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => { remember.set("quote-items", items()); navigate("/get-quotation-qatar"); }} className={className}>
      <FaFileInvoice size={15} aria-hidden="true" /> {t(["Make a quotation", "أنشئ عرض سعر"])}
    </button>
  );
};

export default QuotationButton;
