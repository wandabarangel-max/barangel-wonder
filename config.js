// One shared backend for the installed app and the hosted website.
// On Vercel the API is same-origin. On GitHub Pages it uses the Vercel project.
(() => {
  const host = window.location.hostname;
  const primary = host === "wandabarangel-max.github.io"
    ? "https://barangel-wonder.vercel.app"
    : window.location.origin;
  const fallbacks = [
    "https://barangel-wonder.onrender.com",
    "https://barangelos-barangel-wonder-hub.hf.space"
  ];
  window.BW_BACKENDS = [...new Set([primary, ...fallbacks])];
  window.BW_BACKEND = window.BW_BACKENDS[0];
})();
