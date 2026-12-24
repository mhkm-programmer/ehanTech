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
  tagline: "Construction and Trading Services",
  // The live address, used for canonical links, sitemap and social previews.
  // It must be where the site really opens, or Google will not index it.
  // Change it here when a custom domain is connected.
  url: "https://mhkm-programmer.web.app",
  // Paste the code from Google Search Console > HTML tag here.
  googleVerification: "",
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
  defaultImage:
    "https://images.unsplash.com/photo-1604433203862-93bc73b0f1e9?auto=format&fit=crop&w=1200&h=630&q=75",
  // Add more profiles here (TikTok, Snapchat, X, LinkedIn, YouTube) once they exist.
  social: {
    facebook: "https://www.facebook.com/qatar.interior.maintenence",
    instagram: "https://www.instagram.com/qatar.interior.maintenance/",
  },
  twitterHandle: "",
};
