
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

// Register the service worker in production.
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log(
          "EcoTrace service worker registered:",
          registration.scope
        );
      })
      .catch((error) => {
        console.error(
          "EcoTrace service worker registration failed:",
          error
        );
      });
  });
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
