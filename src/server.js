// ── server.js ── Express app + WhatsApp webhook routes ──────────────────────

const express = require('express');
const config = require('./config');
const { downloadMedia, sendTextMessage } = require('./whatsapp');
const { transcribe } = require('./stt');
const { analyzeSlang } = require('./llm');

const app = express();
app.use(express.json());

// ─── Health check ───────────────────────────────────────────────────────────
app.get('/', (_req, res) => res.send('🟢 Slang Translator Bot is running'));

// ─── GET /webhook ── Meta verification handshake ────────────────────────────
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === config.WHATSAPP_VERIFY_TOKEN) {
    console.log('✅  Webhook verified');
    return res.status(200).send(challenge);
  }

  console.warn('⚠️  Webhook verification failed');
  return res.sendStatus(403);
});

// ─── POST /webhook ── Incoming WhatsApp events ─────────────────────────────
app.post('/webhook', async (req, res) => {
  // Always respond 200 quickly so Meta doesn't retry
  res.sendStatus(200);

  try {
    const entry = req.body?.entry?.[0];
    const changes = entry?.changes?.[0];
    const messages = changes?.value?.messages;
    if (!messages || messages.length === 0) return;

    for (const msg of messages) {
      // Only handle audio / voice messages
      if (msg.type !== 'audio') continue;

      const sender = msg.from;          // e.g. "1234567890"
      const mediaId = msg.audio?.id;
      if (!mediaId) continue;

      console.log(`🎙️  Voice note from ${sender} (media ${mediaId})`);

      // 1. Download the audio
      const audioBuffer = await downloadMedia(mediaId);
      console.log(`   ↳ Downloaded ${audioBuffer.length} bytes`);

      // 2. Transcribe with Whisper
      const rawTranscript = await transcribe(audioBuffer);
      console.log(`   ↳ Transcript: ${rawTranscript.slice(0, 120)}…`);

      // 3. Slang analysis via LLM
      const analysis = await analyzeSlang(rawTranscript);

      // 4. Build the reply
      const parts = [`📝 *Transcript*\n${analysis.transcript}`];
      parts.push(`\n💡 *Meaning*\n${analysis.meaning}`);
      if (analysis.slang_notes) {
        parts.push(`\n🗣️ *Slang Notes*\n${analysis.slang_notes}`);
      }
      const reply = parts.join('\n');

      // 5. Send it back
      await sendTextMessage(sender, reply);
      console.log(`   ↳ Reply sent to ${sender}`);
    }
  } catch (err) {
    console.error('❌  Error handling webhook:', err);
  }
});

// ─── Start ──────────────────────────────────────────────────────────────────
app.listen(config.PORT, () => {
  console.log(`🚀  Server listening on port ${config.PORT}`);
});
