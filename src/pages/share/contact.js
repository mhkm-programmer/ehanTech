import { site } from "../../data/site";

/** An address that opens the visitor's own mail app with everything filled in. */
export const mailLink = (subject, body) => `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** Sends a message straight from the page to our inbox. Fails when the mail service cannot be reached. */
export const sendMail = async ({ name, email, message }) => {
  const { default: emailjs } = await import("emailjs-com");
  return emailjs.send("service_7b92lcx", "template_k6p49ij", { name, email, message }, "wqQwMjjepKRfJ6ah-");
};
