// Vercel is the primary production backend (api/index.py -> Flask app).
// When hosted on Vercel, call the same deployment so preview builds test their own API.
// The GitHub Pages mirror uses the production Vercel API, then Render and Hugging Face as failover.
const BA_VERCEL_API = "https://barangel-wonder.vercel.app";
const BA_RENDER_API = "https://barangel-wonder.onrender.com";
const BA_HF_API = "https://barangelos-barangel-wonder-hub.hf.space";
const BA_HOST = String(location.hostname || "").toLowerCase();
const BA_ON_VERCEL = BA_HOST.endsWith(".vercel.app") && BA_HOST.includes("barangel-wonder");
const BA_PRIMARY_API = BA_ON_VERCEL ? location.origin : BA_VERCEL_API;
window.BW_BACKENDS = [BA_PRIMARY_API, BA_RENDER_API, BA_HF_API];
window.BW_BACKEND = window.BW_BACKENDS[0];
// Chat and streaming use the direct Cloudflare Worker; legacy media endpoints
// remain on the configured backend list until their provider adapters are migrated.
window.BW_CLOUD_API = "https://barangel-wonder.wandabarangel.workers.dev";
