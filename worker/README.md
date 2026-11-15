# Online palm reading — relay service

The app never contains the AI key (it is open source, so anyone could copy a key from it).
Instead, this small Cloudflare Worker keeps the key secret and forwards the palm photo to Anthropic's Claude.
It stores nothing.

## What you need
1. **Anthropic API account** — console.anthropic.com → sign up → Billing (add a card; a small prepaid credit is enough) → **API Keys → Create key**. Copy the key (starts with `sk-ant-`).
2. **Cloudflare account** (free) — dash.cloudflare.com → sign up.

## Deploy (about 10 minutes, no coding)
1. Cloudflare dashboard → **Workers & Pages → Create → Create Worker**. Name it `jothida-malar-palm` → **Deploy**.
2. Click **Edit code**, delete everything, paste the whole of `worker/palm-worker.js`, click **Deploy**.
3. Worker → **Settings → Variables and Secrets → Add**:
   * `ANTHROPIC_API_KEY` = your key (type **Secret**)
   * `APP_TOKEN` = any long random word you make up, e.g. `malar-7Gk29xQp` (type **Secret**)
   * optional `MODEL` = `claude-sonnet-5-5` (default) — or `claude-haiku-5-5` for lower cost
4. Copy the worker address shown at the top, e.g. `https://jothida-malar-palm.YOUR-NAME.workers.dev`.
5. In the app source, open `src/config.js` and fill in:
   ```js
   export const PALM_ONLINE_URL = 'https://jothida-malar-palm.YOUR-NAME.workers.dev';
   export const PALM_APP_TOKEN = 'malar-7Gk29xQp';
   ```
6. Commit the change on GitHub → run the **Release** workflow again → upload the new `.aab` to Play.

## Protect your money
* Anthropic console → **Limits**: set a monthly spend limit (for example US$10).
* Cloudflare → your worker → **Settings → Rate limiting** (or a WAF rate-limit rule): e.g. 10 requests per minute per IP.
* Each reading sends one photo of about 1100 px. Check current prices at anthropic.com/pricing; a reading with Sonnet costs roughly a rupee or two.

## Privacy
Update the Play **Data safety** form as listed in `store/store-listing.txt` (Photos: collected, not shared, processed ephemerally, optional).
The privacy policy in `docs/privacy-policy.html` already describes the online palm reading.

If `PALM_ONLINE_URL` is left empty, the app simply offers the offline guided reading only.
