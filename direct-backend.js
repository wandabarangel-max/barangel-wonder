/* Wonder AI direct-backend policy.
 * Ignore legacy browser-saved Render/Hugging Face URLs: all application API
 * traffic goes to the Cloudflare Worker. Provider credentials stay server-side.
 */
(function () {
  const BW = window.BW = window.BW || {};
  const DIRECT = "https://barangel-wonder.wandabarangel.workers.dev";
  BW.backends = () => [DIRECT];
  BW.backend = () => DIRECT;
})();
