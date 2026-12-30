# Wonder AI — Supabase setup

This project uses Supabase for private user data, account sessions, the contact inbox, and user-owned file storage. The browser uses the Supabase **publishable** key only. Never add a service-role or secret key to `config.js`, JavaScript, HTML, or any `NEXT_PUBLIC_*` variable.

## Project

- Project ref: `rtmunrftfusleufjitqs`
- API URL: `https://rtmunrftfusleufjitqs.supabase.co`
- Browser library: pinned Supabase JS v2 UMD CDN
- Private storage bucket: `wonder-files`
- Schema snapshot: `schema.sql`

The database schema and policies are already applied to the hosted project. User-owned tables and storage objects are protected with RLS. Public contact submissions are insert-only; the public role cannot read the inbox.

## Email OTP sign-in configuration

Wonder now uses a six-digit email verification code. The app does not pass a browser redirect URL when requesting the code, so the login flow no longer depends on a localhost callback or email-link deep linking.

In Supabase Dashboard → Authentication → Email Templates, set **both** templates below to send the code:

**Magic Link** template:
```html
<h2>Your Wonder AI sign-in code</h2>
<p>Enter this six-digit code in Wonder AI to sign in:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
<p>If you did not request this code, you can ignore this email.</p>
```

**Confirm sign up** template:
```html
<h2>Confirm your Wonder AI account</h2>
<p>Enter this six-digit code in Wonder AI to verify your email:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
<p>If you did not request this code, you can ignore this email.</p>
```

Use the `{{ .Token }}` variable, not `{{ .ConfirmationURL }}`, in both templates. Supabase uses the confirmation template for new or unconfirmed addresses when email confirmations are enabled; leaving a link in either template can still produce a link instead of a code.

The app sends the code with Supabase Auth and verifies it in-app using `verifyOtp({ email, token, type: 'email' })`. Supabase controls delivery limits and code expiry.

## Data behaviour

- Existing browser localStorage values are retained.
- On sign-in, local data is uploaded; remote data is downloaded only when the matching local section is empty.
- IndexedDB chat messages, flashcards, cards, agent records, bot records, and project records are included in sync.
- Large media blobs are not copied automatically; use the authenticated `BW.supabase.uploadFile(file, path)` helper to upload a file to the user's private folder.
- A user must sign in on each device before private data is synchronised.

## External integrations

Vercel environment variables for the Supabase URL and publishable key are configured for production, preview, and development. Other provider credentials are intentionally not fabricated. AI providers, email services, social networks, WhatsApp Business APIs, Telegram bots, and external cloud services each require their own authorised credentials and provider configuration. A ChatGPT-connected account is not automatically an OAuth connection inside this public website.

The app retains a no-key chat fallback where the provider remains available and rate limits permit it. Image/video generation and most third-party integrations need their own credentials.


## GPU worker network

The remote GPU bridge is deployed as the Supabase Edge Function named wonder-gpu-bridge. It authenticates signed-in Wonder users for worker registration and job creation, and separately issued high-entropy worker tokens for polling and artifact upload.

The schema migration at migrations/20261230_wonder_gpu_worker_network.sql creates:
- wonder_gpu_workers: owner-scoped worker status and capabilities.
- wonder_gpu_worker_credentials: hashed one-time worker tokens; never readable by browser users.
- wonder_gpu_jobs: private generation/inference queue with leases.
- wonder_gpu_artifacts: owner-scoped index of outputs in the existing private wonder-files bucket.

Do not expose the Supabase service-role key to the browser or GPU notebook. The Edge Function uses its server-side service-role environment. GPU output uploads use short-lived signed upload URLs scoped to a single object path. Generated artifacts are stored under the authenticated user's folder in wonder-files.
