# Ehan Tech — Company Website

Marketing website for **Ehan Tech Construction and Trading Services W.L.L.** (Qatar).
It presents the company's service divisions, each with its own landing page:

- Construction & Maintenance
- Aluminium, Glass & Metal Works
- Curtains & Blinds
- Furniture (home and office)
- Flooring & Interior Finishing
- Tents & Outdoor Works
- Events & Exhibitions
- Hospitality & Cleaning
- Manpower Supply
- Digital Services

Plus About, Services, Portfolio, Gallery, Blog, FAQ, Contact, Terms and Privacy Policy pages.

## Tech stack

- [React 18](https://react.dev) with [React Router 6](https://reactrouter.com)
- [Vite 6](https://vitejs.dev) for dev server and builds
- [Tailwind CSS 3](https://tailwindcss.com)
- Framer Motion, React Slick and React Icons for UI
- EmailJS for the contact form
- Hosted on Firebase Hosting (a Netlify-style `_redirects` file is also included)

## Getting started

Requires Node.js 18 or newer.

```bash
npm install --legacy-peer-deps
npm run dev
```

The dev server runs at http://localhost:5173.

## Scripts

| Command           | What it does                                   |
| ----------------- | ---------------------------------------------- |
| `npm run dev`     | Start the dev server with hot reload           |
| `npm run build`   | Build the production site into `dist/`         |
| `npm run preview` | Serve the production build locally             |
| `npm run lint`    | Run ESLint (fails on any error or warning)     |

## Project structure

```
src/
  main.jsx                App entry: mounts the router
  routes/Routes.jsx       All routes; pages are lazy-loaded
  layouts/Main.jsx        Shared layout: header, footer, contact bubble
  pages/
    Home/                 Home page and its sections
    products/<Division>/  One folder per service division, one file per service
    reusable/             Shared building blocks (hero slider, FAQ, page title…)
    share/                Header, footer, contact bubble
    about/ contact/ blogs/ FAQ/ portfolio/ service/ terms/ errorPage/
  data/                   Menus, SEO text, banner photos and page content
  i18n/                   Arabic text and the language helpers
  hooks/                  Custom hooks
public/                   Static files copied as-is (data.json, redirects)
```

### Adding a service page

1. Copy an existing page in the matching `src/pages/products/<Division>/` folder.
2. Add a lazy import and a route in `src/routes/Routes.jsx`, e.g.
   `{ path: "/my-service-qatar", element: <My_Service /> }`.
3. Add it to the menu in `src/data/navigation.js`, its title and description in
   `src/data/seo.js`, and its banner photo in `src/data/media.js`.
4. Add the Arabic menu label in `src/i18n/ar.js` and the Arabic text in
   `src/i18n/servicesAr.js`. The build stops if a page has no Arabic title.

### Languages

English pages are at `/...` and Arabic pages at `/ar/...` (right to left).
Write page text as `t(["English", "العربية"])`, and use Tailwind's `ms-`, `me-`,
`ps-`, `pe-`, `start-` and `end-` classes instead of left and right.

## Deploying

```bash
npm run build
firebase deploy --only hosting
```

`firebase.json` serves `dist/` and rewrites every path to `index.html`, so
client-side routes work on refresh.
