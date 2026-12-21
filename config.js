// One shared backend for the installed app and hosted website.
// Vercel is the single default backend. Optional servers can be added explicitly in More → Connect.
(() => {
  const host = window.location.hostname;
  const primary = host === "wandabarangel-max.github.io"
    ? "https://barangel-wonder.vercel.app"
    : window.location.origin;
  window.BW_BACKENDS = [primary];
  window.BW_BACKEND = primary;
})();
