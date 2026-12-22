// Vercel is the primary production backend (api/index.py -> Flask app).
// When hosted on Vercel, call the same deployment so preview builds test their own API.
// Vercel is the sole active application backend. GitHub Pages is a static mirror;
// Supabase provides persistent data. Cloudflare remains configured separately as a
// future alternative but is deliberately not selected by the application.
const BA_VERCEL_API = "https://barangel-wonder.vercel.app";
const BA_HOST = String(location.hostname || "").toLowerCase();
const BA_ON_VERCEL = BA_HOST.endsWith(".vercel.app") && BA_HOST.includes("barangel-wonder");
const BA_PRIMARY_API = BA_ON_VERCEL ? location.origin : BA_VERCEL_API;
window.BW_BACKENDS = [BA_PRIMARY_API];
window.BW_BACKEND = BA_PRIMARY_API;
// Supabase public Data API credentials. The publishable key is safe for browser
// use when exposed tables have correctly configured Row Level Security.
window.BA_SUPABASE_URL = "https://rtmunrftfusleufjitqs.supabase.co";
window.BA_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_fzUREcE1v6WGnFouCxL4Dg_Qv3AEduy";
