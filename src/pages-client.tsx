import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "@tanstack/react-router";

import { getRouter } from "./router";
import "./styles.css";

// The dashboard lives under its own base path on a static host. A path outside
// that base (someone opens /console/, or any old link) must not mount the router
// on a path it cannot own - that made the tab spin and swallowed typing. One
// clean replace puts it back where the app belongs.
const base = import.meta.env.BASE_URL || "/";
if (base !== "/" && !window.location.pathname.startsWith(base)) {
  window.location.replace(base + window.location.hash);
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("The application root element was not found.");
}

createRoot(rootElement).render(
  <StrictMode>
    <RouterProvider router={getRouter()} />
  </StrictMode>,
);
