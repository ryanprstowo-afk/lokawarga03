import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function normalizeIndonesianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'lokawarga-rt03-rw05' });
  });

  app.get('/api/whatsapp/status', (_req, res) => {
    const provider = (process.env.WHATSAPP_GATEWAY_PROVIDER || '').trim().toLowerCase();
    const hasToken = Boolean((process.env.WHATSAPP_GATEWAY_TOKEN || '').trim());
    const configured = Boolean(provider && hasToken);

    res.json({
      configured,
      provider: configured ? provider : 'wa.me-direct',
    });
  });

  app.post('/api/whatsapp/send', async (req, res) => {
    const { phone, message } = req.body ?? {};
    if (typeof phone !== 'string' || typeof message !== 'string') {
      res.status(400).json({ ok: false, error: 'Nomor tujuan dan pesan wajib diisi.' });
      return;
    }

    const normalized = normalizeIndonesianPhone(phone);
    if (normalized.length < 10 || normalized.length > 16) {
      res.status(400).json({ ok: false, error: 'Format nomor WhatsApp tidak valid.' });
      return;
    }

    const trimmedMsg = message.trim();
    if (!trimmedMsg) {
      res.status(400).json({ ok: false, error: 'Isi pesan tidak boleh kosong.' });
      return;
    }

    const provider = (process.env.WHATSAPP_GATEWAY_PROVIDER || '').trim().toLowerCase();
    const token = (process.env.WHATSAPP_GATEWAY_TOKEN || '').trim();
    const customUrl = (process.env.WHATSAPP_GATEWAY_URL || '').trim();
    const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();

    const fallbackLink = `https://wa.me/${normalized}?text=${encodeURIComponent(trimmedMsg)}`;

    if (!provider || !token) {
      res.json({
        ok: true,
        mode: 'direct-link',
        waLink: fallbackLink,
        recipient: normalized,
      });
      return;
    }

    try {
      if (provider === 'fonnte') {
        const resp = await fetch('https://api.fonnte.com/send', {
          method: 'POST',
          headers: {
            Authorization: token,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            target: normalized,
            message: trimmedMsg,
          }),
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok) {
          res.status(502).json({ ok: false, error: 'Gagal mengirim via gateway Fonnte.', fallbackLink, detail: data });
          return;
        }
        res.json({ ok: true, mode: 'gateway', provider: 'fonnte', recipient: normalized });
        return;
      }

      if (provider === 'wablas') {
        const endpoint = customUrl || 'https://pati.wablas.com/api/send-message';
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: {
            Authorization: token,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phone: normalized,
            message: trimmedMsg,
          }),
        });
        if (!resp.ok) {
          res.status(502).json({ ok: false, error: 'Gagal mengirim via gateway Wablas.', fallbackLink });
          return;
        }
        res.json({ ok: true, mode: 'gateway', provider: 'wablas', recipient: normalized });
        return;
      }

      if (provider === 'meta') {
        if (!phoneNumberId) {
          res.status(400).json({ ok: false, error: 'WHATSAPP_PHONE_NUMBER_ID belum diatur.', fallbackLink });
          return;
        }
        const resp = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: normalized,
            type: 'text',
            text: { body: trimmedMsg },
          }),
        });
        if (!resp.ok) {
          res.status(502).json({ ok: false, error: 'Gagal mengirim via Meta Cloud API.', fallbackLink });
          return;
        }
        res.json({ ok: true, mode: 'gateway', provider: 'meta', recipient: normalized });
        return;
      }

      if (provider === 'webhook' && customUrl) {
        const resp = await fetch(customUrl, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            phone: normalized,
            message: trimmedMsg,
          }),
        });
        if (!resp.ok) {
          res.status(502).json({ ok: false, error: 'Webhook WhatsApp mengembalikan galat.', fallbackLink });
          return;
        }
        res.json({ ok: true, mode: 'gateway', provider: 'webhook', recipient: normalized });
        return;
      }

      res.json({
        ok: true,
        mode: 'direct-link',
        waLink: fallbackLink,
        recipient: normalized,
      });
    } catch {
      res.status(502).json({
        ok: false,
        error: 'Koneksi ke layanan WhatsApp Gateway gagal.',
        fallbackLink,
      });
    }
  });

  app.post('/api/assistant', async (req, res) => {
    const { question, contextSummary } = req.body ?? {};
    if (typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ ok: false, error: 'Pertanyaan tidak boleh kosong.' });
      return;
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        ok: false,
        error: 'GEMINI_API_KEY belum dikonfigurasi di Settings > Secrets.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Data Portal RT 03 / RW 05 Harapan Mulya:\n${String(contextSummary ?? '')}\n\nPertanyaan pengguna:\n${question.trim()}`,
        config: {
          systemInstruction:
            'Anda adalah Asisten Otomatis Portal LOKAWARGA RT 03 / RW 05 Harapan Mulya, Kelurahan Drajat, Kecamatan Kesambi, Kota Cirebon. Jawab ringkas, akurat dalam bahasa Indonesia yang sopan berdasarkan data RT 03 (secretaryLogs, iuran, kas, agenda, surat, warga) yang diberikan. Jika diminta membuat draf pengumuman atau surat, buat format siap pakai.',
        },
      });

      res.json({
        ok: true,
        answer: response.text ?? 'Maaf, tidak ada jawaban yang dihasilkan.',
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Gagal menghubungi layanan Gemini AI.',
      });
    }
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LOKAWARGA server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
