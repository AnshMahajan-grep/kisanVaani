import { createApp } from './app.mjs';

const PORT = Number(process.env.PORT || 3001);
const app = createApp();

app.listen(PORT, () => {
  const configured = Boolean((process.env.GROQ_API_KEY || '').trim());
  console.log(
    `[KisanVaani API] Listening on port ${PORT} (Groq AI: ${configured ? 'enabled' : 'fallback mode'})`
  );
});
