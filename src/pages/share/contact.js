import { site } from "../../data/site";

/** An address that opens the visitor's own mail app with everything filled in. */
export const mailLink = (subject, body) => `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** The same in Gmail on the web, for people who have no mail app. */
export const gmailLink = (subject, body) => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(site.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** Facebook Messenger with our page, and our Instagram. */
export const messengerLink = `https://m.me/${new URL(site.social.facebook).pathname.replace(/\//g, "")}`;

/** Opens the live chat of tawk.to (site.liveChat). Its script, with its cookies, loads only now. */
export const openLiveChat = ({ name, text }) => {
  const api = (window.Tawk_API ||= {});
  const show = () => { if (name) api.setAttributes?.({ name }, () => {}); if (text) api.addEvent?.("question", { text: text.slice(0, 255) }, () => {}); api.showWidget(); api.maximize(); };
  if (api.maximize) { show(); return; }
  api.onLoad = show;
  api.onChatMinimized = () => api.hideWidget();
  document.head.append(Object.assign(document.createElement("script"), { async: true, src: `https://embed.tawk.to/${site.liveChat}`, charset: "UTF-8", crossOrigin: "*" }));
};

/** Sends a message straight from the page to our inbox. Fails when the mail service cannot be reached. */
export const sendMail = async ({ name, email, message }) => {
  const { default: emailjs } = await import("emailjs-com");
  return emailjs.send("service_7b92lcx", "template_k6p49ij", { name, email, message }, "wqQwMjjepKRfJ6ah-");
};
