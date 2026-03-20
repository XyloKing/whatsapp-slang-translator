// ── llm.js ── LLM slang analysis via OpenAI Chat Completion ─────────────────

const OpenAI = require('openai');
const config = require('./config');

const openai = new OpenAI({ apiKey: config.OPENAI_API_KEY });

const SYSTEM_PROMPT = `You are an expert linguist specializing in slang, AAVE, \
internet speak, regional dialects, Gen-Z lingo, and informal speech from every \
English-speaking culture. You also understand code-switching and multilingual phrases.

Given a raw transcript from a WhatsApp voice message, return ONLY valid JSON \
(no markdown fences) with these keys:

{
  "transcript": "A lightly cleaned-up version of the transcript that stays close to the speaker's original words and tone. Fix obvious speech-to-text errors but keep slang intact.",
  "meaning": "A clear, concise explanation in standard English of what the speaker is actually saying / trying to communicate. Think of it as 'what they really mean.'",
  "slang_notes": "A short bullet list (use • as the bullet) explaining any slang, idioms, abbreviations, or non-obvious phrases. If nothing needs explaining, return an empty string."
}`;

/**
 * Run the slang-analysis pass on a transcript.
 * @param {string} rawTranscript
 * @returns {Promise<{transcript: string, meaning: string, slang_notes: string}>}
 */
async function analyzeSlang(rawTranscript) {
  const res = await openai.chat.completions.create({
    model: 'gpt-4o-mini',            // fast, cheap, great at slang
    temperature: 0.3,
    max_tokens: 1024,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: rawTranscript },
    ],
  });

  const text = res.choices[0].message.content.trim();

  try {
    return JSON.parse(text);
  } catch {
    // Fallback: if LLM didn't return valid JSON, wrap the raw output
    console.warn('⚠️  LLM returned non-JSON. Wrapping raw output.');
    return {
      transcript: rawTranscript,
      meaning: text,
      slang_notes: '',
    };
  }
}

module.exports = { analyzeSlang };
