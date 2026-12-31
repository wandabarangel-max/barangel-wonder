# Telegram media connection for Wonder AI

Wonder AI's Telegram media connector searches and plays videos from **public channels that the owner explicitly configures**. It does not join private groups, bypass Telegram access controls, or copy every file from Telegram. The Telegram account session is kept on the backend and is never returned to the browser.

## 1. Create Telegram API credentials

1. Open https://my.telegram.org/apps and sign in with the Telegram account that is allowed to access the channels.
2. Create an application and copy the API ID and API hash.
3. Keep the API hash private.

## 2. Create a backend session string

Run this on your own Ubuntu/Linux computer, not in a public notebook or repository:

```bash
python3 -m venv .venv
. .venv/bin/activate
python -m pip install --upgrade pip telethon
python - <<'PY'
from telethon.sync import TelegramClient
from telethon.sessions import StringSession

api_id = int(input("Telegram API ID: ").strip())
api_hash = input("Telegram API hash: ").strip()
with TelegramClient(StringSession(), api_id, api_hash) as client:
    print("\nTELEGRAM_SESSION (keep private):\n")
    print(client.session.save())
PY
```

Enter the phone number and one-time Telegram login code when Telethon asks. If Telegram asks for the account's two-step verification password, enter it locally. Never send the generated session string to ChatGPT, publish it in GitHub, or put it in a notebook output.

## 3. Configure Vercel backend environment variables

Open the Wonder AI project in Vercel → Settings → Environment Variables. Add these variables to the backend project:

- `TELEGRAM_API_ID` — numeric API ID
- `TELEGRAM_API_HASH` — API hash
- `TELEGRAM_SESSION` — generated StringSession
- `TELEGRAM_PUBLIC_CHANNELS` — comma-separated public usernames, without @, for example `channel_one,channel_two`

Only add channels you are authorised to access and whose public video content is appropriate to show in Wonder AI. Keep the session and API hash in encrypted environment variables. Do not put them in `.env.example`, source code, or frontend JavaScript.

After saving variables, redeploy the backend. The connector is optional; Wonder AI remains usable if it is not configured.

## 4. Test the connection

- Status: `/api/media/telegram/status`
- Search: `/api/media/telegram/search?q=engineering`
- The Wonder Media & TV → Telegram tab provides the same search and in-site playback UI.

The server proxies only accessible video messages from configured channels. The current preview limit is 28 MB per video to protect serverless memory and execution time. Larger videos open in Telegram. Telegram media availability and channel search results depend on the connected account, channel permissions, Telegram API limits and regional/network conditions.

## 5. Rights and media handling

A public Telegram post is not automatically public-domain or licensed for redistribution. Wonder AI provides source links and an in-site preview for configured content, but users must verify creator permissions and item-level rights before downloading, republishing or incorporating media into another product. The connector does not scrape private channels or remove watermarks.
