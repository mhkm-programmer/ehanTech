# Ehan Tech — Company Website

Marketing website for **Ehan Tech Construction and Trading Services** (Qatar).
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
| `npm run profiles`| Write the PDF company profiles again (needs Chrome) |
| `npm run lint`    | Run ESLint (fails on any error or warning)     |

## Project structure

```
src/
  main.jsx                App entry: mounts the router
  routes/Routes.jsx       All routes; pages are lazy-loaded
  layouts/Main.jsx        Shared layout: header, footer, contact bubble
  pages/
    tools/                Product designer, calculators, measuring and drawing pages
    Home/                 Home page and its sections
    products/<Division>/  One folder per service division, one file per service
    reusable/             Shared building blocks (hero slider, FAQ, page title…)
    share/                Header, footer, contact bubble
    about/ contact/ blogs/ FAQ/ portfolio/ service/ terms/ errorPage/
  tools/                  The tools themselves (product drawings, calculators, floor plan)
  data/                   Menus, SEO text, banner photos and page content
  i18n/                   Arabic text and the language helpers
  hooks/                  Custom hooks
public/                   Static files copied as-is (data.json, redirects)
```

### The product designer

- `tools/ProductDesigner.jsx` is the editor; `DesignerPanels.jsx` holds its side panel and
  `controls.jsx` the small form controls.
- `tools/layers.js` draws, moves and orders the layers; `render.js` fits a drawing to the photo.
- `tools/products.js` lists every product with its styles, sizes and colours, and draws it flat.
- `tools/grid.js` holds rows and columns (add, remove, merge, split, resize); `GridEditor.jsx`
  edits them. A product gets them by listing its cell types under `grid` in `products.js`.
- `tools/picture.js` crops, recolours and clears the background of pictures.
- `tools/models.js` builds the same products in 3D, `stage3d.js` sets up the scene and
  `Viewer3D.jsx` shows it. three.js loads only for the 3D view and the preview.
- `tools/Preview.jsx` is the full-screen preview; `sheet.js` draws its printable pages and
  `describe.js` writes the details used there and in the WhatsApp message.
- `tools/designFile.js` saves a design to a file and checks it when it is opened again.
- `tools/joinery.js` describes wardrobes, cabinets, TV units and kitchens once, for both views.

- `tools/rooms.js` holds the ready rooms, `room3d.js` builds them in 3D, `fitPhoto.js` fits
  products to a customer's photo and `video.js` records the 3D video.

A new product needs an entry in `products.js` and a builder in `models.js`.

### Papers and pictures

- `tools/paper.js` draws pages and writes the PDF; `PaperDesk.jsx` is the form beside the page.
- `CvMaker`, `LetterMaker`, `DocumentMaker` (quotation, invoice, receipt) and `GetQuotation`
  (the customer's quotation to us) use it. **Put your prices in `src/data/rates.js`** and the
  quotation fills them in; a service without a price says "To be confirmed".
- `PassportPhoto`, `BackgroundRemover` and `ImageTools` work on the visitor's device. People are
  found with the files in `public/person-cutout/` (see its README.txt).
- The PDF profiles on the Portfolio page are listed in `src/data/profiles.js`. After changing
  services, the address or the phone number, run `npm run profiles`.

### Adding a service page

1. Copy an existing page in the matching `src/pages/products/<Division>/` folder.
2. Add a lazy import and a route in `src/routes/Routes.jsx`, e.g.
   `{ path: "/my-service-qatar", element: <My_Service /> }`.
3. Add it to the menu in `src/data/navigation.js`, its title and description in
   `src/data/seo.js`, and its banner photo in `src/data/media.js`.
4. Add the Arabic menu label in `src/i18n/ar.js` and the Arabic text in
   `src/i18n/servicesAr.js`. The build stops if a page has no Arabic title.

5. Choose its tools in `serviceTools` in `src/data/tools.js`:
   `[calculator, product, style]`. Products are drawn in `src/tools/products.js`
   and calculators are in `src/tools/calculators.js`. Customer photos stay in the
   browser; nothing is uploaded.

### Portfolio, news and legal pages

- `src/data/portfolio.js`: one page for each kind of work. Its photos come from `src/data/gallery.js` by category.
- `src/data/updates.js`: company news, newest first. Only things that have really happened.
- `src/data/legal.js`: the Privacy Policy and Terms. Change `legalDate` when the text changes.
- `src/data/nextSteps.js`: what each free tool offers the customer to order next.

### Pictures and words in the menus

`src/pages/reusable/LinkPicture.jsx` gives every menu link its picture. A new shop product needs an icon there,
or a drawing in `public/photos/shop/<item>.webp`. `src/data/searchWords.js` lists the everyday words, in Arabic
and English, that lead to each page in the site search.

### Accessibility

`src/pages/share/AccessMenu.jsx` holds the visitor's choices (text size, contrast, no movement, underlined links)
and `ReadAloud.jsx` reads the page aloud with the device's own voice. Use `calm()` from `src/calm.js` before starting
any movement in code.

### Languages

English pages are at `/...` and Arabic pages at `/ar/...` (right to left).
Write page text as `t(["English", "العربية"])`, and use Tailwind's `ms-`, `me-`,
`ps-`, `pe-`, `start-` and `end-` classes instead of left and right.

## Deploying

```bash
npm run build
firebase deploy --only hosting
```

## Order photos

Customers add photos to an order in every shop. A WhatsApp or email link can only carry text, so there are two ways the photos arrive:

- **Uploads off (the default).** On a phone the customer sees two steps: open our chat, then share the design and photos into it. On a computer the order picture is on the clipboard, ready to paste.
- **Uploads on.** The photos go to the company's Firebase project and the message carries their link, so nothing is left to attach.

### Free uploads (no bank card)

1. In the Firebase console open **Firestore Database** and press **Create database** (production mode, any region).
2. Open its **Rules** tab, paste everything from `firestore.rules` and press **Publish**. Visitors can then add order pictures, and nothing else. Anyone who has an order's link can open its pictures.
3. Add `VITE_ORDER_UPLOADS=free` to `.env.local`, then build and deploy.

The link in the order opens `/order-pictures`, which shows the pictures with a button to save each one. The free plan holds 1 GB; delete old orders in the console.

### Firebase Storage

1. In the Firebase console, open Storage and set it up. Firebase asks for a billing plan.
2. Put the rules in place: `firebase deploy --only storage`. They let visitors add JPEG and PNG photos up to 6 MB, and nothing else.
3. Add `VITE_ORDER_UPLOADS=on` to `.env.local`, then build and deploy.

Photos are kept until you delete them in the console.

## AI voice for video ads

The ads maker makes videos from pictures and clips. The customer can always record a voice or add a sound file. To add an AI voice in Arabic and English (Google Gemini, through Firebase AI Logic):

1. In the Firebase console open **AI Logic**, press **Get started** and choose the **Gemini Developer API**.
2. Turn on **App Check** for the website there, so other sites cannot use up your allowance.
3. Add `VITE_AI_VOICE=on` to `.env.local` (and `VITE_RECAPTCHA_KEY=` with the App Check site key), then build and deploy.

The script text is sent to Google to be read aloud. Without the setting the AI voice button is not shown.


`firebase.json` serves `dist/`, where the build has written one HTML file per page.
Unknown addresses get `404.html` with a "not found" status.
