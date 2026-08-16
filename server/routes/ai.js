import express from 'express';

const MAX_PROMPT_LENGTH = 4000; // reasonable limit

export default function createAiRouter() {
  const router = express.Router();

  router.post('/', async (req, res) => {
    try {
      if (!req.body) return res.status(400).json({ error: 'Missing request body' });
      let { prompt } = req.body;
      if (typeof prompt !== 'string') return res.status(400).json({ error: 'prompt must be a string' });
      prompt = prompt.trim();
      if (!prompt) return res.status(400).json({ error: 'prompt is required' });
      if (prompt.length > MAX_PROMPT_LENGTH) return res.status(400).json({ error: 'prompt too long' });

      const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
      if (!OPENROUTER_API_KEY) {
        console.error('OPENROUTER_API_KEY missing in server environment');
        return res.status(500).json({ error: 'Server not configured' });
      }

      // Call OpenRouter Chat Completions (OpenAI-compatible)
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'HTTP-Referer': 'http://localhost:5173',
          'X-Title': 'Veda 2.0'
        },
        body: JSON.stringify({
          model: 'openrouter/free',
          messages: [
            { role: 'user', content: prompt }
          ]
        }),
      });

      if (!response.ok) {
        const status = response.status;
        let errText = '';
        try {
          const errBody = await response.text();
          errText = errBody;
        } catch (_) {}
        if (status === 429) {
          return res.status(429).json({ error: 'Upstream rate limit' });
        }
        console.error('OpenRouter error:', status, errText ? errText.slice(0,200) : '');
        return res.status(status >= 400 && status < 600 ? status : 502).json({ error: 'Upstream error' });
      }

      const data = await response.json();
      const text = data?.choices?.[0]?.message?.content;
      if (!text || typeof text !== 'string') {
        return res.status(502).json({ error: 'Invalid response from upstream' });
      }

      return res.json({ text: String(text) });
    } catch (err) {
      console.error('AI route error:', err && err.message ? err.message : err);
      return res.status(500).json({ error: 'AI request failed' });
    }
  });

  return router;
}
