import "./index.css";

import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import router from "./routes/Routes.jsx";
import { prefetchOnHover } from "./routes/prefetch.js";
import { loadLanguage } from "./i18n";

// Arabic text is fetched before the first render; if that fails the site still opens.
loadLanguage()
  .catch((error) => console.error("Could not load the translations", error))
  .finally(() => {
    ReactDOM.createRoot(document.getElementById("root")).render(
      <React.StrictMode>
        <RouterProvider router={router} />
      </React.StrictMode>
    );
    prefetchOnHover(router);
  });
