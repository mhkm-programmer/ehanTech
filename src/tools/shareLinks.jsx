import { FaEnvelope, FaFacebookF, FaLinkedinIn, FaTelegramPlane, FaWhatsapp } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { plainButton } from "./ui";
import { CopyButton } from "./textUi";
import { t } from "../i18n";

const q = encodeURIComponent;
const apps = [
  ["WhatsApp", FaWhatsapp, (url, text) => `https://wa.me/?text=${q(`${text}\n${url}`)}`],
  ["Facebook", FaFacebookF, (url) => `https://www.facebook.com/sharer/sharer.php?u=${q(url)}`],
  ["X", FaXTwitter, (url, text) => `https://twitter.com/intent/tweet?url=${q(url)}&text=${q(text)}`],
  ["Telegram", FaTelegramPlane, (url, text) => `https://t.me/share/url?url=${q(url)}&text=${q(text)}`],
  ["LinkedIn", FaLinkedinIn, (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${q(url)}`],
  [["Email", "البريد"], FaEnvelope, (url, text) => `mailto:?subject=${q(text)}&body=${q(`${text}\n${url}`)}`],
];

/** Send a link with the apps people use. */
const ShareLinks = ({ url, text }) => (
  <ul className="flex flex-wrap gap-2">
    {apps.map(([name, Icon, to]) => (
      <li key={t(name)}>
        <a href={to(url, text)} target="_blank" rel="noopener noreferrer" className={plainButton}><Icon size={15} aria-hidden="true" /> {t(name)}</a>
      </li>
    ))}
    <li><CopyButton text={url} /></li>
  </ul>
);

export default ShareLinks;
