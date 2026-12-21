// Default backend. Owners can enter several comma/newline-separated backend URLs in More -> Connect.
// This matches the service name in render.yaml; replace it in Connect if Render assigns a different URL.
window.BW_BACKENDS = ["https://barangel-wonder.onrender.com", "https://barangelos-barangel-wonder-hub.hf.space"];
window.BW_BACKEND = window.BW_BACKENDS[0];
// Chat and streaming use the direct Cloudflare Worker; legacy media endpoints
// remain on the configured backend list until their provider adapters are migrated.
window.BW_CLOUD_API = "https://barangel-wonder.wandabarangel.workers.dev";
