import React from "react";
import { createRoot } from "react-dom/client";
import App from "./app";
import init, { actions, resumeAudio } from "./dnb";
import store from "./store";
import { setSeed } from "./random";

const isProd =
  typeof import.meta !== "undefined" &&
  import.meta &&
  import.meta.env &&
  typeof import.meta.env.PROD === "boolean"
    ? import.meta.env.PROD
    : false;
const url = new URL(window.location.href);
const seedParam =
  url.searchParams.get("code") ||
  url.searchParams.get("seed") ||
  url.searchParams.get("ip") ||
  url.searchParams.get("address");
if (seedParam) {
  setSeed(seedParam);
}
init(isProd);
const acts = actions(isProd);

const resumeOnInteraction = () => {
  try {
    resumeAudio();
  } catch (_) {}
  window.removeEventListener("click", resumeOnInteraction);
  window.removeEventListener("touchstart", resumeOnInteraction);
  window.removeEventListener("keydown", resumeOnInteraction);
};
window.addEventListener("click", resumeOnInteraction, { once: true });
window.addEventListener("touchstart", resumeOnInteraction, { once: true });
window.addEventListener("keydown", resumeOnInteraction, { once: true });

createRoot(document.getElementById("root")).render(
  <App store={store} actions={acts} />,
);