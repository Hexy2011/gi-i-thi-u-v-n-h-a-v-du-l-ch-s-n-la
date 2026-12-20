import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Audio transcription and TTS require v1beta (SDK 3.0+ defaults to v1).
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ALLOWED_VOICES = new Set(['Kore', 'Puck', 'Zephyr', 'Charon', 'Fenrir']);
const MAX_CACHE_ENTRIES = 64;
const ttsCache = new Map<string, Buffer>();

function setCache(key: string, wav: Buffer) {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey !== undefined) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, wav);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Server-side Text-to-Speech proxy producing authentic native Vietnamese/English WAV audio
  app.post('/api/tts', async (req, res) => {
    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const rawLang = req.body?.lang === 'en' ? 'en' : 'vi';
    const rawVoice = typeof req.body?.voice === 'string' && ALLOWED_VOICES.has(req.body.voice)
      ? req.body.voice
      : 'Kore';

    if (!rawText) {
      res.status(400).json({ error: 'Thiếu nội dung thuyết minh.' });
      return;
    }

    if (rawText.length > 4000) {
      res.status(400).json({ error: 'Nội dung thuyết minh quá dài.' });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Chưa cấu hình GEMINI_API_KEY trên máy chủ. Vui lòng thiết lập trong phần Settings > Secrets.',
      });
      return;
    }

    const cacheKey = `${rawLang}|${rawVoice}|${rawText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-TTS-Cache', 'HIT');
      res.send(cached);
      return;
    }

    const languageCode = rawLang === 'vi' ? 'vi-VN' : 'en-US';
    const voiceStyle =
      rawLang === 'vi'
        ? rawVoice === 'Puck'
          ? 'Giọng nam người Việt miền Bắc ấm áp, rõ ràng, truyền cảm như hướng dẫn viên bảo tàng di sản lịch sử và du lịch Việt Nam. Đọc đầy đủ, chậm rãi, tự nhiên toàn bộ nội dung thuyết minh từ đầu đến cuối, không bỏ sót bất kỳ câu hay số liệu nào.'
          : 'Giọng nữ người Việt miền Bắc ấm áp, dịu dàng, phát âm chuẩn tiếng Việt tự nhiên, truyền cảm như hướng dẫn viên du lịch và bảo tàng. Đọc đầy đủ, chậm rãi, tự nhiên toàn bộ nội dung thuyết minh từ đầu đến cuối, không bỏ sót bất kỳ câu hay số liệu nào.'
        : rawVoice === 'Puck'
          ? 'Warm, clear, articulate male museum audio guide reading the entire text naturally in English without skipping any details.'
          : 'Warm, clear, welcoming female museum audio guide reading the entire text naturally in English without skipping any details.';

    try {
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: rawText,
            annotations: [
              {
                type: 'speech_metadata',
                style: voiceStyle,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [
            {
              language: languageCode,
              voice: rawVoice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error:
            rawLang === 'vi'
              ? 'Không nhận được dữ liệu âm thanh thuyết minh từ máy chủ.'
              : 'No audio data returned by the speech service.',
        });
        return;
      }

      const wavBuffer = Buffer.from(audio.data, 'base64');
      setCache(cacheKey, wavBuffer);

      res.setHeader('Content-Type', audio.mime_type || 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('X-TTS-Cache', 'MISS');
      res.send(wavBuffer);
    } catch (err) {
      console.error('TTS generation error:', err);
      const message = err instanceof Error ? err.message : String(err);
      const isQuota = message.includes('RESOURCE_EXHAUSTED') || message.includes('429');
      const isAuth = message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403');

      if (isAuth) {
        res.status(403).json({
          error:
            rawLang === 'vi'
              ? 'Khóa API chưa hợp lệ hoặc chưa được cấp quyền. Vui lòng kiểm tra trong Settings > Secrets.'
              : 'Invalid or unauthorized API key. Please check Settings > Secrets.',
        });
        return;
      }

      if (isQuota) {
        res.status(429).json({
          error:
            rawLang === 'vi'
              ? 'Đã vượt hạn mức tạo giọng đọc tạm thời. Vui lòng thử lại sau ít phút.'
              : 'Speech synthesis quota temporarily reached. Please try again shortly.',
        });
        return;
      }

      res.status(500).json({
        error:
          rawLang === 'vi'
            ? 'Không thể tạo thuyết minh giọng Việt lúc này. Vui lòng thử lại.'
            : 'Unable to generate narration audio right now. Please try again.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Son La Heritage server running at http://localhost:${PORT}`);
  });
}

startServer();
