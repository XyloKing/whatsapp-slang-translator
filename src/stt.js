// ── stt.js ── Whisper speech-to-text via OpenAI ─────────────────────────────

const OpenAI = require('openai');
const config = require('./config');

const openai = new OpenAI({ apiKey: config.OPENAI_API_KEY });

/**
 * Transcribe an audio buffer using OpenAI Whisper.
 * If the detected language isn't English the API will still transcribe it;
 * we also offer a `translate` option that forces English output.
 *
 * @param {Buffer} audioBuffer  – raw audio bytes (ogg/opus from WhatsApp)
 * @param {object} [opts]
 * @param {boolean} [opts.translate=false] – use Whisper's translate mode
 * @returns {Promise<string>} transcript text
 */
async function transcribe(audioBuffer, opts = {}) {
  // Whisper expects a File-like object; we use the Node.js helper from openai
  const file = new File([audioBuffer], 'voice.ogg', { type: 'audio/ogg' });

  if (opts.translate) {
    // Translate mode: forces English output regardless of source language
    const result = await openai.audio.translations.create({
      file,
      model: 'whisper-1',
    });
    return result.text;
  }

  // Default transcription (preserves source language)
  const result = await openai.audio.transcriptions.create({
    file,
    model: 'whisper-1',
  });
  return result.text;
}

module.exports = { transcribe };
