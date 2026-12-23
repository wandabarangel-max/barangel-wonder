# Wonder AI media library

This directory is the source catalogue for visual learning media used by the
native Android app. The first native media slice loads Commons photographs over
HTTPS, caches them in app-private storage and keeps creator/licence/source
metadata attached to every item.

## Starter African engineering photographs

- **Welding Workshop.jpg** — Fahariya — CC BY-SA 4.0 — Nigeria.
  https://commons.wikimedia.org/wiki/File:Welding_Workshop.jpg
- **Solar panel installation techicians.jpg** — SAgbley — CC BY-SA 4.0 — Ghana.
  https://commons.wikimedia.org/wiki/File:Solar_panel_installation_techicians.jpg
- **Engineers at the Construction Site 05.jpg** — Manu4ster — CC BY-SA 4.0 — Uganda.
  https://commons.wikimedia.org/wiki/File:Engineers_at_the_Construction_Site_05.jpg
- **Local welder workshop in Lagos.jpg** — Jonywikis — CC0 1.0 — Nigeria.
  https://commons.wikimedia.org/wiki/File:Local_welder_workshop_in_Lagos.jpg

The app must preserve attribution and licence metadata when media is cached,
copied into a lesson pack, or shown in a course. The first implementation uses
network loading plus private cache; bundled offline image packs are a separate
build step and must be measured in the APK rather than simulated with padding.
