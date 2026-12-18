# Wonder AI — deployment checklist

This guide separates the online launch from software that must be installed on a personal computer later.

## What is ready in the repository

- Static Wonder AI frontend and installable PWA files.
- Flask backend and portable Dockerfile.
- Render Blueprint configuration.
- Cloudflare Worker source for hosted chat plus R2/D1 storage.
- CI checks for backend, browser JavaScript and Cloudflare Worker tests.
- GitHub Pages deployment workflow (after Pages is set to GitHub Actions).

**Important:** code in GitHub is not the same as a live service. The external hosting accounts, secrets and cloud resources below must be configured by the account owner.

## Part A — publish the website

1. Open the repository: https://github.com/wandabarangel-max/barangel-wonder
2. Open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open **Actions** and enable workflows if GitHub asks.
5. Run **Deploy Wonder AI frontend to GitHub Pages** once with **Run workflow**, or push a new commit to `main`.
6. Wait for the workflow to finish successfully.
7. Open: https://wandabarangel-max.github.io/barangel-wonder/

The workflow will redeploy the static website automatically after future pushes to `main`.

## Part B — deploy the Flask backend

The website needs a backend for AI chat, image/video requests, search, admin tools and cloud proxying.

1. Sign in to Render and choose **New → Blueprint**.
2. Connect the GitHub repository `wandabarangel-max/barangel-wonder`.
3. Let Render read the root `render.yaml` and create the service named `barangel-wonder-api`.
4. In the service's **Environment** settings, set:
   - `ADMIN_USERNAME=barAngel`
   - `ADMIN_PASSWORD_HASH` — generate a hash locally with the command below; do not put your plain password in the environment variable.
   - `ALLOWED_ORIGINS=https://wandabarangel-max.github.io`
   - `SECRET_KEY` — generate a long random secret, or use Render's generated value if the Blueprint created one.
   - Add only the provider API keys you actually have. Leave unused provider keys blank.
   - Leave `WONDER_CLOUD_URL` and `WONDER_CLOUD_TOKEN` blank until Part C is complete.
5. Save the environment settings and deploy the service.
6. Copy the actual service URL shown by Render. Test:
   `https://YOUR-RENDER-SERVICE-URL/api/health`
   It should return JSON with `"ok": true`.
7. Test:
   `https://YOUR-RENDER-SERVICE-URL/api/status`
   This reports which providers are configured. A provider is not ready merely because its name appears in the interface; it needs a valid key and available quota.
8. Open the website → **More → Connect**. Add the exact Render service URL (without `/api`), save it, and choose **Test connection**.

### Generate the admin password hash on Ubuntu

This command asks for the password without displaying it and prints only the hash. Run it in a local terminal; do not paste the password into ChatGPT or GitHub.

```bash
python3 -c 'import getpass,secrets,hashlib; p=getpass.getpass("Choose admin password: "); salt=secrets.token_hex(16); digest=hashlib.pbkdf2_hmac("sha256",p.encode(),bytes.fromhex(salt),200000).hex(); print("pbkdf2$200000$"+salt+"$"+digest)'
```

Copy the printed hash into Render's `ADMIN_PASSWORD_HASH` field. Keep the actual password in a password manager. If you later change the password from Admin, update the environment hash too so it survives a restart.

### Optional GitHub publishing from Admin

Only if you want Admin edits to publish content back into the repository, create a narrowly scoped GitHub token with **Contents: Read and write** for this repository only, then set `GITHUB_TOKEN` in Render. Do not put it in frontend files or commit it.

## Part C — deploy Wonder AI Cloud (hosted LLM + storage)

This is optional for the first website launch, but it is the next step for the independent hosted chat and persistent media backup. It does not replace the Flask backend.

1. Have the eligible Cloudflare account owner sign in to Cloudflare. Follow the provider's age and account rules; do not enter false details or bypass verification.
2. On the Ubuntu computer used for deployment, ensure Node.js LTS and npm are available. Wrangler is a deployment tool, not a requirement for website visitors.
3. Open a terminal at the repository folder and run:

   ```bash
   cd cloudflare
   npx wrangler@latest login
   npx wrangler@latest r2 bucket create barangel-wonder-files
   npx wrangler@latest d1 create barangel-wonder
   ```

4. Wrangler prints a D1 database ID. Open `cloudflare/wrangler.toml` and replace `REPLACE_WITH_D1_DATABASE_ID` with that exact ID. Save the file.
5. Create the metadata table in the remote database:

   ```bash
   npx wrangler@latest d1 execute barangel-wonder --remote --file=schema.sql
   ```

6. Create a long random service token and enter it when Wrangler prompts:

   ```bash
   npx wrangler@latest secret put WONDER_CLOUD_TOKEN
   ```

   Keep a secure copy of the same token for the backend environment. Never put it in GitHub files, frontend JavaScript or a public message.

7. Deploy the Worker:

   ```bash
   npx wrangler@latest deploy
   ```

8. Copy the Worker URL printed by Wrangler and test:
   `https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/health`
9. In Render → Environment, add:
   - `WONDER_CLOUD_URL=https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev`
   - `WONDER_CLOUD_TOKEN` = the same secret entered in step 6.
10. Save and redeploy the Flask service. Sign into Wonder AI Admin and check **Cloud** status. It should show the Worker as connected.

Cloudflare's free allocations are capped, not unlimited. Check the current account dashboard and model eligibility before use. The current published Workers AI free allocation is 10,000 Neurons/day; R2 and D1 also have monthly/daily limits. Heavy video generation is not included in this hosted LLM/storage service.

## Part D — verify the complete online launch

- [ ] GitHub Pages workflow succeeded and the website opens.
- [ ] Render backend `/api/health` returns `ok: true`.
- [ ] Website **More → Connect** test succeeds.
- [ ] `/api/status` shows at least one chat provider as ready.
- [ ] Admin login works with the password you chose.
- [ ] If Part C is configured, Worker `/health` returns `ok: true` and Admin → Cloud reports connected.
- [ ] Test one normal chat request before trying media generation.
- [ ] Test one small gallery upload and verify the cloud backup only if R2 is connected.

## Leave for the later offline-install stage

Do not install these just to launch the hosted website:

- Ollama and downloaded local language models.
- Local image/video generation models and their large model files.
- Docker Engine / Compose for running the backend on your own Ubuntu computer.
- Local GPU/CPU acceleration libraries, model caches and offline data packs.

The online website can be used without those local models. Local installations will be a separate phase for running selected AI features on your own machine.

## Important operating limits

- Render's free service may sleep when idle, so the first request can be slow.
- AI provider free quotas, model access and trial credits vary. Video generation may consume paid credits.
- The Cloudflare Worker is a companion service. The Flask backend remains necessary for the full app.
- The current video job state is held in backend process memory. Do not scale the Flask service to multiple workers/instances until job state is moved to durable storage.
- Do not share passwords, API keys, Cloudflare tokens or GitHub tokens in chat. Enter them only into the relevant provider's private settings.
