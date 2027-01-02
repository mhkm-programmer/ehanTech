/**
 * Business details shared by the header, footer, SEO tags and the
 * build-time prerender script. Plain data only (no JSX).
 */
export const site = {
  // As on the commercial registration.
  name: "Ehan Tech Construction and Trading Services",
  arabicName: "إيهان تيك كونستركشن آند تريدينغ سيرفيسز",
  founded: "2025-02-23",
  shortName: "Ehan Tech",
  // The name of the free tools and help, in the menu, the footer and on their page. Change it here only.
  // Others that would fit: ["Doha Helper", "مساعد الدوحة"], ["Salam Qatar Guide", "دليل سلام قطر"], ["Easy Qatar", "قطر أسهل"].
  helpName: ["Qatar Life Hub", "دليلك في قطر"],
  tagline: "Construction and Trading Services",
  // The live address, used for canonical links, sitemap and social previews.
  // It must be where the site really opens, or Google will not index it.
  // index.html has it too: change both when the domain changes.
  url: "https://www.ehantechs.com",
  // How the address is written where people read it: on papers, pictures and videos.
  domain: "www.ehantechs.com",
  // Paste the code from Google Search Console > HTML tag here.
  googleVerification: "",
  // The same for the others, each from its own webmaster page. Leave empty what you do not use.
  verification: { "msvalidate.01": "", "yandex-verification": "", "p:domain_verify": "", "facebook-domain-verification": "", "baidu-site-verification": "", "naver-site-verification": "" },
  phone: "+97450755702",
  phoneDisplay: "+974 5075 5702",
  whatsapp: "97450755702",
  email: "info.etcts@gmail.com",
  owner: "Md Humayun Kabir Miazee",
  // The times themselves are in hours.js.
  hours: "Sat - Thu: 7:00 AM - 12:00 midnight",
  friday: "Friday: emergency services",
  whatsappHours: "WhatsApp: open 24 hours",
  delivery: "Delivery across Qatar. The delivery charge is added and confirmed with your order.",
  address: {
    street: "Shop 304, Souq Al Haraz, Building 30, Street 850, Zone 26, Najma",
    district: "Najma, Doha",
    city: "Doha",
    country: "QA",
  },
  // The logo lives in public/: logo.svg for screens, logo-512.png where a picture file is needed.
  logo: "/logo.svg",
  logoPng: "/logo-512.png",
  defaultImage: "https://www.ehantechs.com/og/home.jpg",
  // Add more profiles here (TikTok, Snapchat, X, LinkedIn, YouTube) once they exist.
  social: {
    facebook: "https://www.facebook.com/qatar.interior.maintenence",
    instagram: "https://www.instagram.com/qatar.interior.maintenance/",
  },
  twitterHandle: "",
  // Live chat on the site itself: make a free account at https://www.tawk.to, open Administration > Chat Widget,
  // and copy the two codes at the end of the "Direct Chat Link" here, like "64ab…/1h5…". The chat window then
  // gets a "Live chat" button, and you answer on your phone in the tawk.to app. Empty: no such button.
  liveChat: "",
};
