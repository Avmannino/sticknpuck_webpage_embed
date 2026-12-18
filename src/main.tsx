import React from "react";
import ReactDOM from "react-dom/client";

import App from "./app/App";
import "./index.css";

import { initWixAutoHeight } from "./wixAutoHeight.js";

// =========================================
// INITIALIZE WIX AUTO-HEIGHT
// =========================================

initWixAutoHeight();

// =========================================
// RENDER REACT APPLICATION
// =========================================

ReactDOM.createRoot(
  document.getElementById("root")!
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);