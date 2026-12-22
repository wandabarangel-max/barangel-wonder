# Wonder AI — Supabase setup

This project uses Supabase for private user data, account sessions, the contact inbox, and user-owned file storage. The browser uses the Supabase **publishable** key only. Never add a service-role or secret key to `config.js`, JavaScript, HTML, or any `NEXT_PUBLIC_*` variable.

## Project

- Project ref: `rtmunrftfusleufjitqs`
- API URL: `https://rtmunrftfusleufjitqs.supabase.co`
- Browser library: pinned Supabase JS v2 UMD CDN
- Private storage bucket: `wonder-files`
- Schema snapshot: `schema.sql`

The database schema and policies are already applied to the hosted project. User-owned tables and storage objects are protected with RLS. Public contact submissions are insert-only; the public role cannot read the inbox.

## One dashboard setting still required for email sign-in

In Supabase Dashboard → Authentication → URL Configuration:

1. Set Site URL to `https://barangel-wonder.vercel.app`.
2. Add these Redirect URLs:
   - `https://barangel-wonder.vercel.app/**`
   - `https://wandabarangel-max.github.io/barangel-wonder/**`
3. Save the settings.

The app sends passwordless email sign-in links. Email delivery and confirmation depend on the Supabase Auth email provider and its configured rate limits.

## Data behaviour

- Existing browser localStorage values are retained.
- On sign-in, local data is uploaded; remote data is downloaded only when the matching local section is empty.
- IndexedDB chat messages, flashcards, cards, agent records, bot records, and project records are included in sync.
- Large media blobs are not copied automatically; use the authenticated `BW.supabase.uploadFile(file, path)` helper to upload a file to the user's private folder.
- A user must sign in on each device before private data is synchronised.

## External integrations

Vercel environment variables for the Supabase URL and publishable key are configured for production, preview, and development. Other provider credentials are intentionally not fabricated. AI providers, email services, social networks, WhatsApp Business APIs, Telegram bots, and external cloud services each require their own authorised credentials and provider configuration. A ChatGPT-connected account is not automatically an OAuth connection inside this public website.

The app retains a no-key chat fallback where the provider remains available and rate limits permit it. Image/video generation and most third-party integrations need their own credentials.
