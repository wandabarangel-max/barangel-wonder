/*
 * Retired Android-only home replacement.
 *
 * Wonder AI Android must render the original website experience from index.html.
 * Native capabilities belong in native-bridge.js and must enhance the existing
 * pages without replacing their content, navigation, media or identity.
 *
 * Kept as a compatibility shim so older imports fail safely instead of
 * overwriting the real website home with a simplified card dashboard.
 */
export function installNativeAppHome() {
  return false;
}
