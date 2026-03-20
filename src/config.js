// ── config.js ── load & validate environment variables ──────────────────────

const required = [
  'WHATSAPP_VERIFY_TOKEN',
  'WHATSAPP_TOKEN',
  'WHATSAPP_PHONE_NUMBER_ID',
  'OPENAI_API_KEY',
];

const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`❌  Missing required env vars: ${missing.join(', ')}`);
  process.exit(1);
}

module.exports = {
  // WhatsApp Cloud API
  WHATSAPP_VERIFY_TOKEN: process.env.WHATSAPP_VERIFY_TOKEN,
  WHATSAPP_TOKEN: process.env.WHATSAPP_TOKEN,
  WHATSAPP_PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID,
  GRAPH_API_BASE: 'https://graph.facebook.com/v21.0',

  // OpenAI (Whisper + Chat)
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,

  // Server
  PORT: parseInt(process.env.PORT, 10) || 3000,
};
