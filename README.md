# WhatsApp Voice-Note Slang Translator 🎙️➡️📝

A WhatsApp bot that listens for voice notes, transcribes them with **OpenAI Whisper**, then uses **GPT-4o-mini** to produce:

- A cleaned-up **transcript** (keeps the speaker's original words & slang)
- A plain-English **meaning** ("what they really meant")
- Optional **slang notes** explaining any non-obvious phrases

Built with Node.js + Express, the official **WhatsApp Cloud API** (Meta), and deployed on **Railway**.

---

## Architecture

```
WhatsApp voice note
      │
      ▼
  POST /webhook  ← Express server (Railway)
      │
      ├─ 1. Download audio via Graph API
      ├─ 2. Transcribe via OpenAI Whisper
      ├─ 3. Analyze slang via GPT-4o-mini
      └─ 4. Reply on WhatsApp with results
```

## Project Structure

```
whatsapp-slang-translator/
├── src/
│   ├── server.js      # Express app + webhook routes
│   ├── whatsapp.js    # Send messages & download media
│   ├── stt.js         # Whisper transcription
│   ├── llm.js         # Chat completion + slang prompt
│   └── config.js      # Environment variable loader
├── .env.example       # Template for env vars
├── .gitignore
├── package.json
└── README.md
```

---

## Prerequisites

| What | Where to get it |
|------|----------------|
| **Node.js 18+** | [nodejs.org](https://nodejs.org) |
| **Meta Developer Account** | [developers.facebook.com](https://developers.facebook.com) |
| **OpenAI API Key** | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| **Railway Account** | [railway.com](https://railway.com) |
| **GitHub Account** | [github.com](https://github.com) |

---

## Step 1 — Create a WhatsApp Cloud API App

1. Go to [developers.facebook.com](https://developers.facebook.com) and log in (or sign up).
2. Click **My Apps → Create App**.
3. Choose **Business** type → give it a name (e.g. "Slang Translator") → Create.
4. On the app dashboard, find **WhatsApp** in the product list and click **Set Up**.
5. You'll land on the **WhatsApp > API Setup** page. Note down:
   - **Phone Number ID** — under "From" phone number
   - **Temporary Access Token** — click "Generate" (valid 24 hrs; see below for permanent)
6. You'll also see a test phone number Meta gives you. You can send messages **to yourself** from this number during development.

> **Permanent token:** For production, create a System User in Business Settings → generate a permanent token with `whatsapp_business_messaging` permission.

---

## Step 2 — Get an OpenAI API Key

1. Go to [platform.openai.com/api-keys](https://platform.openai.com/api-keys).
2. Click **Create new secret key** and copy it immediately.
3. Make sure your account has credits loaded (Whisper + GPT-4o-mini costs are very low — typically under $0.01 per voice note).

---

## Step 3 — Run Locally (Optional)

```bash
# Clone the repo
git clone https://github.com/XyloKing/whatsapp-slang-translator.git
cd whatsapp-slang-translator

# Install dependencies
npm install

# Copy and fill in your env vars
cp .env.example .env
# Edit .env with your real values

# Start the dev server (auto-restarts on file changes)
npm run dev
```

For local webhook testing, use [ngrok](https://ngrok.com):
```bash
ngrok http 3000
# Use the https://xxxx.ngrok.io/webhook URL in Meta's webhook config
```

---

## Step 4 — Deploy to Railway

1. Push your code to a GitHub repo (e.g. `XyloKing/whatsapp-slang-translator`).
2. Go to [railway.com](https://railway.com) → **New Project** → **Deploy from GitHub Repo**.
3. Select your repo. Railway auto-detects Node.js and runs `npm install` + `npm start`.
4. Go to your service's **Settings → Variables** tab and add:

   | Variable | Value |
   |----------|-------|
   | `WHATSAPP_VERIFY_TOKEN` | Any string you choose (e.g. `my-secret-verify-token`) |
   | `WHATSAPP_TOKEN` | Your Meta access token |
   | `WHATSAPP_PHONE_NUMBER_ID` | Your phone number ID from Meta |
   | `OPENAI_API_KEY` | Your OpenAI secret key |

   > `PORT` is set automatically by Railway — don't add it.

5. Go to **Settings → Networking** and click **Generate Domain** (or add a custom domain). Copy the public URL, e.g. `https://your-app.up.railway.app`.

---

## Step 5 — Connect the Webhook

1. Back on [developers.facebook.com](https://developers.facebook.com), go to your app → **WhatsApp → Configuration**.
2. Under **Webhook**, click **Edit**:
   - **Callback URL:** `https://your-app.up.railway.app/webhook`
   - **Verify Token:** the exact string you set as `WHATSAPP_VERIFY_TOKEN`
3. Click **Verify and Save**. If the server is running, Meta will hit `GET /webhook` and it should succeed.
4. Under **Webhook Fields**, subscribe to: **messages**.

---

## Step 6 — Test It

1. Open WhatsApp on your phone.
2. Send a **voice note** to the test number shown in Meta's API Setup page (or your own business number).
3. Wait a few seconds — you should receive a reply with the transcript, meaning, and slang notes.
4. Check Railway's deploy logs if anything goes wrong.

---

## Environment Variables Reference

| Variable | Required | Description |
|----------|----------|-------------|
| `WHATSAPP_VERIFY_TOKEN` | Yes | Your chosen verify token for Meta's webhook handshake |
| `WHATSAPP_TOKEN` | Yes | Meta Graph API access token for WhatsApp |
| `WHATSAPP_PHONE_NUMBER_ID` | Yes | Your WhatsApp business phone number ID |
| `OPENAI_API_KEY` | Yes | OpenAI API key (used for Whisper + GPT-4o-mini) |
| `PORT` | No | Server port (defaults to 3000; Railway sets this automatically) |

---

## Design Choices

- **OpenAI Whisper** for STT — best accuracy for slang-heavy speech, handles accents well.
- **GPT-4o-mini** for analysis — fast, cheap, and surprisingly good at slang interpretation.
- **No database** — stateless by design; each voice note is processed independently.
- **No Twilio / Baileys** — uses the official Meta WhatsApp Cloud API for reliability and compliance.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Webhook verification fails | Check that `WHATSAPP_VERIFY_TOKEN` matches in Railway AND Meta |
| Bot doesn't reply | Check Railway logs; make sure you subscribed to `messages` webhook field |
| "Unauthorized" downloading media | Your `WHATSAPP_TOKEN` may have expired — regenerate it |
| LLM returns weird output | Check the `llm.js` system prompt; adjust `temperature` if needed |

---

## License

MIT
