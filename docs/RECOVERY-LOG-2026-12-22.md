# Wonder AI recovery log — 22 December 2026

## Active baseline
- Repository: `wandabarangel-max/barangel-wonder`
- Protected production branch: `main`
- Working branch: `recovery/master-architecture-page-audit-2026-12-22`
- Current recovery branch: `recovery/master-architecture-page-audit-2026-12-22` (check GitHub for the live HEAD; this log does not pin itself to a stale commit SHA).

## Completed in this recovery session
1. Added `docs/WONDER-MASTER-ARCHITECTURE-RECOVERY.md` with the connected platform architecture, page order, shared contracts, quality gates and non-regression rules.
2. Repaired the shared image-slot resolver in `core.js` so Technology and brand image slots resolve through a complete, known mapping rather than guessed filenames.
3. Repaired Technology detail-image rendering to use `BW.img()` and its branded fallback instead of deleting failed images.
4. Fixed route retry behavior: retry now clears the page root and stale `_built` state, allowing failed lazy-built pages to render again.
5. Restructured the Technology page heading and added connected navigation shortcuts to workshops, University, media, library and agents.
6. Changed Technology card imagery into labelled, keyboard-accessible visual launch controls.
7. Added responsive styles for the Technology visual cards and navigation.
8. Bumped `style.css`, `core.js` and `app.js` cache versions in `index.html` so browsers and PWA caches can receive the repair.

## Validation completed
- Parsed `data/images.json`: 23 image slots.
- Parsed `data/technology.json`: 12 Technology records.
- All 12 Technology records have image slots.
- Every catalogue asset filename is present in the repository tree.
- Every Technology slot exists in the image catalogue.
- Vercel preview build for commit `cf1fed342273154c1eac1aeb568c1ff0a7e7ae74` completed and reached READY.
- The preview build log reports a successful build and deployment.
- Runtime log query for that preview returned no matching errors in the available 30-minute window. This does not test browser-side JavaScript or image rendering.

## Deployment limitation
The Vercel API rejected a forced deployment of the latest recovery commit with the account/team deployment quota response: `api-deployments-free-per-day`, retry after 24 hours. Therefore, the latest two commits (responsive Technology CSS and cache-version bumps) are on the GitHub recovery branch but are not yet included in the READY preview deployment. Do not describe that preview as containing those latest commits. Production `main` has not been changed.

## Still required before Technology is marked verified
- Deploy latest branch head after Vercel quota resets or an authorized deployment route is available.
- Test all 12 Technology cards on mobile and desktop.
- Confirm each image displays its mapped asset or branded fallback.
- Test each detail sheet, each of the five specialist bot actions, three research actions and licensed image retrieval behavior.
- Test all five Technology page navigation shortcuts.
- Inspect browser console and network requests on a real browser/device.
- Record defects and fixes before moving to the next page.

## Non-regression reminder
No merge to `main` until the latest preview passes route, image, action, media, connectivity and mobile checks. Keep existing features and content unless a specific defect is proven and a minimal repair is agreed.


## Additional work — route coverage and Channels destination

9. Audited the 20 parent-prompt destinations against the HTML view containers and JavaScript route registrations. All 20 now have a registered route handler in the recovery branch.
10. Found that Channels had a dedicated HTML container and drawer entry but no first-class BW.views.channels handler. The approved-channel catalogue and Sources tab already existed inside Media Hub; the missing route made the standalone destination incomplete.
11. Added a dedicated Channels route in barangel-media-network.js that reuses the existing approved-channel catalogue, source links, embedded playback actions and save actions. This avoids a duplicate channel data system.
12. Bumped the media-network script cache token in index.html from v15 to v16 so clients request the route addition.

## Additional validation
- Static route-registration audit: 20/20 canonical routes have a handler.
- Channels route: source code reuses the existing build(root) and showTab(section, 'channels') functions; its Sources tab filters to approved entries and retains provider playback/open actions.
- This is source-level verification only. No real browser/device navigation, playback, image network, console, or touch test has yet been completed.
- Latest branch head at the time of this log update: see the branch compare result; deployment remains blocked by the previously reported Vercel daily deployment quota.


## Additional work — Workshops and guided projects

13. Compared script load order with route ownership and found that barangel-labs.js replaces the earlier Workshops route from barangel-operational-pages.js. This explains why the newer interactive workshop appeared while the earlier guided project catalogue/calculator page was no longer the active route.
14. Preserved the current interactive workshop implementation (3D scene, mechanics, electrical and Python labs, game missions, browser CAD/simulation launchers) and added a guided project pathway shelf sourced from data/barangel_project_courses.json.
15. Each project card now exposes its staged outcomes and learning modes and launches a contextual Wonder AI project-mentor prompt. This restores guided project progression without replacing the existing interactive labs.
16. Bumped barangel-labs.js cache token from v9 to v10. Corrected newline escaping in the generated project-mentor prompt.

## Workshops verification status
- Source inspection confirms the workshop route still calls the existing workshop renderer and bindWorkshop() before loading and appending the project pathway shelf.
- The project shelf is sourced from the existing seven-record project-course catalogue; a small fallback exists if the catalogue is unavailable.
- The current interactive lab modules are still loaded after this route and continue to decorate the same Workshops page.
- Not yet verified in a browser: WebGL/Three.js runtime, Pyodide CDN worker startup, touch gestures, calculator output, or project prompt submission.


## Latest source validation pass

- JavaScript syntax compilation passed for app.js, core.js, barangel-media-network.js and barangel-labs.js using a parse-only compile check (the application code was not executed).
- JSON parsing passed for data/barangel_project_courses.json (7 pathways), data/barangel_channels.json (49 catalogue entries), data/images.json (23 slots) and data/technology.json (12 records).
- Confirmed index.html requests barangel-media-network.js?v=16 and barangel-labs.js?v=10.
- These checks do not substitute for real browser testing or a fresh Vercel deployment.


## Visual asset pipeline and personal Image Vault

17. Extended the University course visual resolver. It now prioritizes images deliberately imported into the user's private Image Vault, then cached images, the existing Wonder media image connector, Wikimedia Commons, and Openverse as fallback. It keeps generated barAngel course art as the local fallback when online image search is unavailable.
18. Wikimedia Commons image results retain source-page links, creator metadata and licence labels. Openverse results retain the original landing page, creator, licence name and licence URL metadata. Course thumbnails now expose a visible source/licence credit link instead of silently using remote images.
19. Added image-first thumbnails to the seven guided Workshops project cards, using the same shared image resolver and preserving the existing project stages and actions.
20. Added a private Image Vault tab to the existing Library. Users can import JPG, PNG, WebP and AVIF files; the page stores them in the existing private Supabase `wonder-files` bucket under the signed-in user's folder and stores only metadata in local storage. The University resolver can reuse those imported images on matching course labels and project cards.
21. Verified Supabase project `rtmunrftfusleufjitqs` is active and healthy. Confirmed the `wonder-files` bucket exists and is private, with SELECT/INSERT/UPDATE/DELETE policies scoped to the authenticated user's own folder. No new bucket or migration was created.
22. Bumped University visual media, Library and Workshops asset cache versions.

## Image pipeline validation
- Syntax compilation passed for `barangel-library.js`, `university-course-visual-media.js` and `barangel-labs.js`.
- Confirmed the HTML loads the new Image Vault, University visual media and Workshops asset versions.
- Confirmed the private bucket and owner-scoped storage policies via Supabase metadata queries.
- The user must export/save images from ChatGPT Library to the device and upload them through Wonder's Image Vault; ChatGPT's private Library does not expose a public image URL to the website. This is an intentional authenticated import workflow, not a false claim of automatic cross-product access.
- Live browser tests of upload, image rendering, Openverse/Commons network availability and mobile layout remain pending until a new preview can be deployed.

- Final image-credit refinement: University course thumbnails now display the image creator, provider and licence in a visible linked credit label; the source landing page opens from the label. The label has keyboard focus styling and a compact mobile-safe layout.


## University progress integrity repair

23. Found that the University lesson handler marked a module complete immediately after opening its tutor chat. This overstated learner progress before the lesson, questions or practical task had been completed.
24. Changed the progress label and stored state to `Lessons started`; the Continue learning action now selects the next not-yet-started module. Existing legacy `done` timestamps are migrated to `started` so no learner history is discarded, but they are no longer presented as completed.
25. Source-level validation still required after this change; no browser test or deployment has been performed.


## University course-card visual upgrade

26. Added lazy, viewport-triggered image hydration to the University course catalogue. Visible course cards now query the shared image resolver, which checks the user's private Image Vault and cached/connected/open-web sources before retaining the existing card fallback.
27. External course images are accepted only from HTTPS URLs. Where an original source page is available, a visible source/licence credit link is added to the image label. Image loading is lazy to avoid launching a large batch of image searches for every course at once.
28. Updated the University and course-image CSS cache tokens. This remains source-level work pending a real browser test of image results, attribution visibility, and mobile card layout.


## Media Hub channel playback repair

29. Audited the approved channel catalogue: 49 entries are approved, but only 3 of 11 YouTube channels had explicit playlist embed URLs. The old UI showed `Open inside Wonder` for every other channel, making channel selection feel like a Play action but opening a publisher information page instead.
30. Updated the channel cards to distinguish playable playlists/live destinations from publisher portals. Known YouTube handles now receive a `Play channel` action that tries the channel's live destination in the in-app player, with a direct-source and Wonder Browser fallback. Explicit playlist embed URLs continue to use the existing embedded player. Non-video portals (radio, publications, general websites) are honestly labelled `Open channel` and are not presented as playable videos.
31. This is a source-level playback improvement; live-stream availability and iframe permission still require browser/device verification.


## PWA cache refresh

32. Incremented the service-worker shell cache from `bw-v109` to `bw-v110` so installed PWA clients request the updated Media Hub channel player rather than remaining on the previous cached shell. External image caching remains bounded and API/user data remains excluded from the service-worker cache.


## Multi-provider Media Hub player integration

33. Connected Media Hub video-result normalization to the existing `BW.universalPlayer.embedFor()` resolver. Search results now attempt supported YouTube, Vimeo, Dailymotion, TikTok, Instagram, Rumble, PeerTube and Internet Archive embed patterns before falling back to the original publisher link. This reuses the app's existing provider-aware resolver instead of maintaining a second incomplete list.
34. Unsupported provider pages are now labelled `Open original video` rather than `Open in Wonder`, avoiding a false promise that an information page is a playable video. Refreshed the Media Hub script query token and advanced the PWA cache to `bw-v111`.
35. JavaScript syntax validation passed. This still requires live provider tests on Android; provider embedding, account sign-in and regional restrictions can prevent playback even when a valid embed URL is generated.


## 3D Workshop camera and Android interaction audit

36. Inspected the native WebGL Workshop renderer and found the orbit camera was being transformed twice: yaw and pitch already changed the camera position, then the same orbit angles were applied again through a second view rotation matrix. Removed the redundant transform so drag orbit is applied once and the camera consistently looks at the model.
37. Confirmed the Workshop canvas has `touch-action:none`, pointer capture for drag orbit, wheel zoom, responsive mobile layout, and pauses the animation when the page becomes hidden. The gear model, shaft, machined block and bracket remain available; gear calculations remain ideal kinematics only.
38. Passed JavaScript syntax compilation for the updated WebGL module. Updated its script cache token and the PWA shell to `bw-v112`. This is a source-level correction; actual WebGL rendering, touch gestures, performance and Android install behaviour still need a live browser/device test after deployment.


## Android build pipeline recovery-branch support

39. Audited the Capacitor Android pipeline after the prior debug-APK/install complaints. The workflow already assembles debug and release APKs plus an AAB, replaces the Capacitor placeholder launcher icon with the barAngel icon at Android densities, configures the `com.barangel.wonderai` auth callback, verifies the signed release APK/application ID, and publishes a direct APK release asset.
40. Found the workflow only auto-triggered on pushes to `main`, so commits on this recovery branch could not produce an Android build automatically. Added the recovery branch to the push trigger and set release `target_commitish` to the exact workflow commit, preventing a recovery APK tag from accidentally targeting a different branch tip.
41. The workflow change is committed on the recovery branch. A successful Android APK build, installation, launcher-icon verification on a physical Android device and runtime navigation test are not yet confirmed; the next triggered workflow run must pass before an APK is presented as ready.


39. Technology page visual isolation repair: scoped responsive grid layout for technology subject cards, fixed-height landscape media thumbnails with centered crop, overflow-safe content/actions, and explicit responsive rules so shared `.chan`/media styling cannot expand a portrait image into the page. Restored visible inline SVG icons in technology destination and specialist-assistant actions and explicitly paints icons after render. Cache-busted `style.css` to v16. Source-level syntax/markup checks required; live browser and Android verification remain outstanding.
