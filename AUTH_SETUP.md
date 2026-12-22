# Wonder AI authentication configuration

This repository uses Supabase Auth directly from the browser and Capacitor Android app. The public frontend uses only the Supabase publishable key; private database rows and files are protected by RLS.

## Supabase URL Configuration

In Supabase Dashboard → Authentication → URL Configuration:

- **Site URL:** `https://barangel-wonder.vercel.app`
- **Additional Redirect URLs:**
  - `https://barangel-wonder.vercel.app/**`
  - `https://wandabarangel-max.github.io/barangel-wonder/**`
  - `com.barangel.wonderai://auth/callback`

The app supplies an explicit redirect target for every email and Google sign-in request. Do not leave the Site URL as localhost in the hosted project.

## Email verification

The account panel supports both:
- Opening the email verification / magic link on the same device.
- Entering a six-digit email OTP when the configured email template includes `{{ .Token }}`.

For the Confirm signup and Magic link templates, include both the confirmation link (`{{ .ConfirmationURL }}`) and the one-time code (`{{ .Token }}`) so users can choose either method. The browser client detects the returned auth session; the Android bridge handles the `com.barangel.wonderai://auth/callback` deep link.

Supabase's default email sending has rate limits. The UI enforces a 60-second resend cooldown; repeated recovery requests can still be rate-limited by Supabase.

## Google sign-in

The Wonder UI now calls Supabase OAuth with the Google provider. To activate it:

1. In Google Cloud Console, create an OAuth client for a Web application.
2. Add these Authorized JavaScript origins:
   - `https://barangel-wonder.vercel.app`
   - `https://wandabarangel-max.github.io`
3. Add this Authorized redirect URI:
   - `https://rtmunrftfusleufjitqs.supabase.co/auth/v1/callback`
4. In Supabase Dashboard → Authentication → Sign In / Providers → Google, enable Google and enter that OAuth Client ID and Client Secret.
5. Save and test on Vercel, GitHub Pages and the Android app.

Google OAuth credentials belong in Supabase's provider settings, not in public JavaScript, GitHub files or client-side environment variables.

## Security

- Keep RLS enabled on every exposed table.
- Never put the Supabase service-role key in the frontend or Android bundle.
- Enable Supabase leaked-password protection.
- For production email delivery, configure a trusted SMTP provider and keep its credentials in Supabase's protected settings.
