import React from "react";
import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { MotionConfig } from "framer-motion";
import App from "./App.tsx";
import { receiveSession } from "./lib/authHandoff";
import { ErrorBoundary } from "./pages/other/NotFound.tsx";
import "./index.css";

receiveSession();

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </MotionConfig>
    </HelmetProvider>
  </React.StrictMode>,
);
