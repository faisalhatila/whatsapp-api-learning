# whatsapp-api-learning

Express + TypeScript server for receiving WhatsApp Cloud API webhook notifications.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env and set VERIFY_TOKEN to a secret string you choose
npm run dev
```

Server runs on **port 5000** by default.

## Endpoints

| Method | Path       | Purpose                          |
|--------|------------|----------------------------------|
| GET    | `/health`  | Health check                     |
| GET    | `/webhook` | Meta webhook verification        |
| POST   | `/webhook` | Incoming messages & status updates |

## Connect to Meta

1. Create an app at [Meta for Developers](https://developers.facebook.com/).
2. Add the **WhatsApp** product and get a test phone number.
3. Expose your local server with a tunnel (e.g. [ngrok](https://ngrok.com/)):

   ```bash
   ngrok http 5000
   ```

4. In Meta → WhatsApp → Configuration → Webhook:
   - **Callback URL:** `https://<your-ngrok-url>/webhook`
   - **Verify token:** same value as `VERIFY_TOKEN` in your `.env`
   - Subscribe to the **messages** field.

5. Send a message to your WhatsApp test number — you should see it logged in the terminal.

## Scripts

- `npm run dev` — start with hot reload
- `npm run build` — compile TypeScript to `dist/`
- `npm start` — run compiled output
