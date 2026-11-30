import express from 'express';
import { generateAIResponse } from './groqService.mjs';

export function createApp(options = {}) {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    const apiKey = (options.apiKey ?? process.env.GROQ_API_KEY ?? '').trim();
    res.json({
      ok: true,
      groqConfigured: Boolean(apiKey),
    });
  });

  app.post('/api/chat', async (req, res) => {
    const body = req.body ?? {};
    if (!body.message || typeof body.message !== 'string') {
      return res.status(400).json({
        error: 'message is required',
      });
    }

    const result = await generateAIResponse(body, options);
    return res.json(result);
  });

  return app;
}
