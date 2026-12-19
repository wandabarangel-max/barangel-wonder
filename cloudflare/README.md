# Wonder AI Cloud (Cloudflare)

This optional independent cloud service gives Wonder AI a hosted open LLM, persistent object storage and metadata. Cloudflare Workers AI runs the models, R2 stores files, and D1 indexes file metadata. It complements the Flask backend rather than claiming to replace every Flask route.

## Free-tier target (check your dashboard before launch)

- Workers: 100,000 requests/day on Workers Free.
- Workers AI: 10,000 Neurons/day on Workers Free. When the daily allocation is exhausted, inference stops until the quota resets or the account is upgraded.
- R2 Standard: 10 GB-month storage, 1 million Class A operations and 10 million Class B operations/month, with no egress fee.
- D1 Free: up to 5 GB total storage, 5 million rows read/day and 100,000 rows written/day.
- Some model IDs or features can require paid billing. Avoid enabling models not included in your free allocation.

These are limited free allocations, not unlimited cloud compute. Heavy image/video generation should remain on specialized providers. The cloud LLM is intended for text chat, research assistance and small tasks.

## One-time Cloudflare setup from Ubuntu

1. Create/sign in to your Cloudflare account.
2. Install Node.js LTS, then Wrangler:
   `npm install --global wrangler`
3. Authenticate:
   `wrangler login`
4. From the repository root, create the resources only if they do not already exist:
   ```bash
   cd cloudflare
   wrangler r2 bucket create barangel-wonder-files
   ```
   The existing D1 database is already referenced in `wrangler.toml`; do not create a duplicate.
5. The `account_id` and D1 `database_id` are already configured in `cloudflare/wrangler.toml`. Confirm they match your Cloudflare dashboard.
6. Create the D1 metadata table:
   `wrangler d1 execute barangel-wonder --remote --file=schema.sql`
7. Generate a long random token and store it as a Worker secret:
   `wrangler secret put WONDER_CLOUD_TOKEN`
   Use the exact same value as `WONDER_CLOUD_TOKEN` in the Flask backend's secret environment. Never put this token in browser JavaScript or GitHub.
8. Deploy:
   `wrangler deploy`
9. Check the URL printed by Wrangler:
   `curl https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/health`

Account creation, resource creation and secret entry require the account owner. Follow Cloudflare's current account eligibility and local age requirements; if you are not eligible to own the account, a parent or guardian must manage it. Do not enter false details or bypass verification. Set usage alerts and keep within free quotas.

## Connect the Cloud LLM to the Flask backend

Set these backend environment variables:
- `WONDER_CLOUD_URL=https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev`
- `WONDER_CLOUD_TOKEN=the-same-secret-entered-in-Wrangler`

The Flask API registry can then route to Wonder Cloud LLM. Its model allowlist is configured in `wrangler.toml`. If a custom API registry already exists in `runtime/apis.json`, add the provider in Admin -> API Manager; existing custom records are intentionally not overwritten.

## Authenticated storage API

All storage operations require the service token:
- `PUT /v1/storage/<key>` uploads file bytes.
- `GET /v1/storage/<key>` downloads the file.
- `DELETE /v1/storage/<key>` deletes the file.
- `GET /v1/storage?prefix=gallery/` lists up to 100 metadata records.

Allowed content types: image, video, audio, PDF and text. Maximum object size is 25 MB. Use namespaced keys such as `gallery/owner/file.webp`.

When this service is configured on the Flask backend, Admin image uploads are copied into R2 and generated Wonder AI gallery media is backed up automatically (up to 20 MB per item). The browser keeps its local IndexedDB copy as well. Gallery backup keys are scoped to a random browser owner ID; they are not a multi-user account system.

## Security and operations

- The service token is server-to-server only. Never expose it to the browser.
- The Worker health endpoint reports service bindings but never reveals secrets.
- Configure Cloudflare rate-limiting rules and usage alerts before public launch.
- Back up important objects separately; free-tier quotas and provider policies can change.
- The service currently uses a single shared service token, not multi-user accounts. Do not store private user records until proper user authentication and per-user authorization are implemented.
