# Wonder AI Integrations Setup

The Admin page has an Integrations tab for Metricool and Gmail.

## Metricool

Wonder's website is a separate application from ChatGPT. A Metricool connection made through ChatGPT's Metricool MCP does not automatically grant the Wonder website access.

Wonder uses the official Metricool REST API. Metricool currently lists REST API access for Advanced and Custom plans; its MCP connector has separate plan availability.

1. In Metricool, open Account Settings → API and copy the REST API access token.
2. In Wonder Admin → Integrations, enter the token, Metricool user ID, and brand ID.
3. Save the connection, then use Test Metricool.
4. Use Load last 30 days to retrieve Instagram feed posts, reels, stories, and TikTok videos.

The token is sent only to the authenticated backend. It is encrypted in the integrations vault and never returned to the browser.

## Gmail

1. Create a Google Cloud project and enable the Gmail API.
2. Configure the OAuth consent screen and add the mailbox as a test user if the app is in Testing mode.
3. Create an OAuth Client ID of type Web application.
4. Copy the exact redirect URI shown in Wonder Admin → Integrations into the OAuth client's Authorized redirect URIs.
5. Enter the Client ID and Client Secret in Wonder Admin, save, and press Connect Gmail.
6. Approve the requested read-only and compose scopes. Wonder can search mail and create drafts; it does not send messages automatically.

## Encrypted vault

The vault uses Fernet encryption. Set a private INTEGRATION_VAULT_KEY (recommended) or a strong SECRET_KEY of at least 32 characters in the backend environment. Never place the decryption key in the public repository.

The encrypted vault is stored in the backend runtime. If GITHUB_TOKEN and GITHUB_REPO are configured, ciphertext is also backed up to runtime/integrations-vault.json; the decryption key remains server-side. Otherwise, attach persistent storage to the backend or credentials may need to be entered again after the backend is replaced.

Do not commit .env, Metricool tokens, Google OAuth secrets, Gmail refresh tokens, or the vault key.
