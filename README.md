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
| `npm run deploy`  | Build, put online, and tell the search engines  |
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

### The 3D home designer

- `tools/HomeDesigner.jsx` is the page, `HomePlan.jsx` the floor plan and `HomePanels.jsx` its side panels.
- `tools/homes.js` holds the rooms, walls, doors, the ready homes and how rooms are furnished by themselves.
- `tools/homeOps.js` splits, merges and copies rooms, walls, doors and furniture, and holds the building parts.
- `tools/partTools.js` cuts, mirrors and adds to the parts of a product, for the 3D maker and the home designer; `PartPanels.jsx` shows its controls.
- `tools/homeStage.js` draws a home in 3D, lets people walk in it, and holds the films; `HomeFilm.jsx` records them.
- `tools/homeSheet.js` draws the plan with its sizes for printing.
- `?home=villa` (or another key of `templates`) opens the page with that home.

### Ready 3D designs and their pages

- `tools/modelLibrary.js`, `modelLibraryMore.js`, `modelRuns.js`, `modelSets.js` and `homes.js` hold the designs.
- Each has a page at `/designs/…`. Its facts are in `data/designList.js`, its words are made in `data/designs.js`, and all the
  pictures are in one file, `scripts/designs.pack`, which the build unpacks to `dist/designs`. A new design works in the
  tools at once; it gets a page when it has a row in `designList.js` and a picture in the pack.
- `tools/designPresets.js` makes the ready designs of the product designer; `modelStyles.js` holds the colour styles.
- Choosing another product takes the place of the last one, unless "Add it beside" is on (`ReplaceChoice.jsx`).
- `DesignConnect.jsx` is the bar under each design tool; `advert.js` draws the advert.

### Movement

`layouts/useMotion.js` lets parts of a page rise as they come into view. Put `data-still` on anything that should not move.
Visitors who ask their device, or the accessibility menu, for less movement see none of it.

### Cabinets in any shape

`tools/modelRuns.js` makes kitchens, wardrobes, counters and seats along any line: straight, L, U, round or drawn.
`ShapeBuilder.jsx` is its panel, used by the 3D maker and the home designer.

### The PDF editor

`tools/pdfEdit.js` opens, paints and writes PDFs; `PdfEditor.jsx` is the page. Words in Arabic, Bangla, Hindi and the
other scripts are laid on the page as sharp pictures, so every PDF reader shows them right. Words are found as soon as a
file opens. Pages that are pictures are read by `tools/ocr.js` (Tesseract, on the visitor's device): English and Arabic from
`public/ocr`, other languages from the jsdelivr.net library the first time.

### Papers and pictures

- `tools/paper.js` draws pages and writes the PDF; `PaperDesk.jsx` is the form beside the page.
- `CvMaker`, `LetterMaker`, `DocumentMaker` (quotation, invoice, receipt) and `GetQuotation`
  (the customer's quotation to us) use it. **Put your prices in `src/data/rates.js`** and the
  quotation fills them in; a service without a price says "To be confirmed".
- `PassportPhoto`, `BackgroundRemover` and `ImageTools` work on the visitor's device. People are
  found with the files in `public/person-cutout/` (see its README.txt).
- The name of the free help ("Qatar Life Hub") is `helpName` in `src/data/site.js`.
- Live chat: put the code of a free tawk.to account in `liveChat` in `src/data/site.js`; the chat window then gets a "Live chat" button.
- The policies in the footer are in `src/data/policies.js` (names) and `src/data/legal.js` (text). Read them once and change what is not true for you.
- `npm run profiles -- book` makes only the Design Book again, after the 3D designs change.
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
npm run deploy
```

This builds the site, puts it online and tells Bing, Yandex and other search engines about every page. (The three steps are
`npm run build`, `firebase deploy --only hosting` and `npm run indexnow`.) Google does not take part in it.

## Open jobs

The jobs page reads some employers' systems in the visitor's browser at every visit (`feeds` in `src/data/jobFeeds.js`). The others do not
allow that, so `npm run jobs` reads them on this computer into `public/jobs-now.json`. `npm run deploy` does it every time. Double-click
`AUTO-JOBS.cmd` to have Windows do it every day at 10:00. Once a week it also looks for a CV email on the employers' own careers pages.

## Getting found

The address of the site is `url` in `src/data/site.js` and once in `index.html`. The build writes the sitemap, `robots.txt`,
`feed.xml`, `llms.txt`, and the title, description, keywords, share picture and structured data of every page.

1. **Google Search Console**: add `ehantechs.com`, put the code in `googleVerification` in `src/data/site.js` (or verify by DNS), deploy, then submit `https://www.ehantechs.com/sitemap.xml`.
2. **Bing Webmaster Tools**: import the site from Search Console. Yandex, Pinterest and the others have a place in `verification`.
3. **Google Business Profile**: set the website to `https://www.ehantechs.com`. For a local company this counts most.
4. **Links from other sites** cannot be made by code. Put the address on Facebook, Instagram and every profile, list the company in Qatar business directories, and ask suppliers and customers to link to it. "Copy link for your website" at the foot of each page gives them the link. Do not buy links: Google marks sites down for it.

## Products made live, furniture pages and cheques

- `src/data/makePages.js`: one page at `/make/<item>-qatar` for each printing, typing and photo product in `src/data/shop.js`.
  Their sizes are in `src/tools/printFormats.js`, the ready designs in `src/tools/printTemplates.js`, the editor is `src/tools/PrintStudio.jsx`
  and the sample pictures are `public/photos/make/<item>.webp`.
- `src/data/furniturePages.js`: the words of the custom tawla page and each office furniture page. Banners: `public/photos/pages`.
  The table maker is `src/tools/TawlaMaker.jsx`.
- `src/tools/cheque.js`: countries, banks, money words and the usual places on a cheque. What a customer sets for a cheque book stays in their browser.
  `src/tools/ChequeSetup.jsx` fits it to a real cheque: size and photo, the places to write, and the printer (feeding, measuring sheet, test).

- `src/data/morePages.js`: ten newer services (kitchens, doors, signs and more). To take one off the site delete its block there,
  its line in `src/data/guideList.js`, and its name where it appears in `src/data/designs.js`, `films.js` and `tools.js`.

## Guides, one for each service

- `src/data/guideList.js`: address, service page, title and summary of each guide. The text is in `src/pages/blogs/guides/<group>.js`.
  `articles.js` joins them to the older articles. A new service needs a guide in both files. Under each guide are ready posts for sharing (`SocialPosts.jsx`).

## Drawing and design tools

- Home Designer: `homeCommands.js` (typed commands), `homeDxf.js` (AutoCAD files in and out), `CommandBar.jsx`.
- 3D Model Maker: `sketch.js` and `SketchBar.jsx` (push and pull, tape, section, GLB, STL, OBJ).
- Drawing Notepad: `drawingSymbols.js` and `drawingSymbolsMore.js` (the library), `planTrace.js` (finds the walls in a picture of a plan).
- Redesign a Photo: `redesignParts.js` (floors, doors, windows…), `redesign.js` (puts them into the photo). Colour Finder: `colours.js`. Work Schedule: `WorkPlanner.jsx`.

Share pictures are in `public/og` (1200 by 630, Arabic ones in `public/og/ar`). A new tool needs one of each, named like its address.

## Order photos

Double-click `DEPLOY.cmd` to put the website online and switch the photos on. It stays open, so you can read whether ORDER PHOTOS is ON.

Customers add photos to an order in every shop. A WhatsApp or email link can only carry text, so the photos go to the company's Firebase project and the message carries their link. `npm run deploy` switches this on by itself and ends with **ORDER PHOTOS: ON** or **STILL OFF**. To do only this step:

```
npm run photos-on
```

It makes the free Firestore database (in Doha) and puts `firestore.rules` in place: visitors can add order pictures, and nothing else. Anyone who has an order's link can open its pictures. When it stays off, the command prints the three steps for the Firebase console.

The website notices by itself that the database is there; nothing has to be built again. The link in the order opens `/order-pictures`, which shows the pictures with a button to save each one. The free plan holds 1 GB; delete old orders in the console.

Until then a phone shares the order and its pictures into our chat together, and on a computer the order picture is on the clipboard, ready to paste. `VITE_ORDER_UPLOADS=off` in `.env.local` keeps it that way.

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
