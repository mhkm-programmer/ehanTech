import "./index.css";

import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider, matchRoutes } from "react-router-dom";
import router from "./routes/Routes.jsx";
import { prefetchOnHover } from "./routes/prefetch.js";
import { basename, loadLanguage } from "./i18n";

/** The page someone came for, so it takes the place of the ready-made one in one go. */
const firstPage = () => matchRoutes(router.routes, window.location.pathname, basename)?.at(-1)?.route.element?.type?.preload?.();

// Arabic text is fetched before the first render; if that fails the site still opens.
Promise.all([loadLanguage(), firstPage()])
  .catch((error) => console.error("Could not load everything for this page", error))
  .finally(() => {
    ReactDOM.createRoot(document.getElementById("root")).render(
      <React.StrictMode>
        <RouterProvider router={router} />
      </React.StrictMode>
    );
    prefetchOnHover(router);
  });
