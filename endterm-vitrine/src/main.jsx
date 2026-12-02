import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ShortlistProvider } from "./context/ShortlistContext.jsx";
import { ToastProvider } from "./context/ToastContext.jsx";
import { registerServiceWorker } from "./services/serviceWorker.js";
import { startReconnectSync } from "./services/sync.js";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/components.css";
import "./styles/pages.css";

registerServiceWorker();
startReconnectSync();

// Global state, outermost first: who is signed in, their study list, and messages.
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <ShortlistProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </ShortlistProvider>
    </AuthProvider>
  </StrictMode>,
);
