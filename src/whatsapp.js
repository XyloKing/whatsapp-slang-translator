// ── whatsapp.js ── WhatsApp Cloud API helpers ───────────────────────────────

const config = require('./config');

const headers = {
  Authorization: `Bearer ${config.WHATSAPP_TOKEN}`,
};

/**
 * Download media bytes from WhatsApp using a media ID.
 * Step 1 → GET the media URL.  Step 2 → GET the actual binary.
 *
 * @param {string} mediaId
 * @returns {Promise<Buffer>}
 */
async function downloadMedia(mediaId) {
  // 1. Retrieve the download URL
  const metaRes = await fetch(`${config.GRAPH_API_BASE}/${mediaId}`, { headers });
  if (!metaRes.ok) {
    const body = await metaRes.text();
    throw new Error(`Failed to get media URL (${metaRes.status}): ${body}`);
  }
  const { url } = await metaRes.json();

  // 2. Download the actual file bytes
  const fileRes = await fetch(url, { headers });
  if (!fileRes.ok) {
    throw new Error(`Failed to download media (${fileRes.status})`);
  }
  const arrayBuffer = await fileRes.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

/**
 * Send a text message back to a WhatsApp user.
 *
 * @param {string} to  – recipient phone number in international format
 * @param {string} body – message text
 */
async function sendTextMessage(to, body) {
  const url = `${config.GRAPH_API_BASE}/${config.WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      ...headers,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to send message (${res.status}): ${err}`);
  }
  return res.json();
}

module.exports = { downloadMedia, sendTextMessage };
