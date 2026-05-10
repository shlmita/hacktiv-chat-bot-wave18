import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';

const app = express();

// Validasi API Key
if (!process.env.GEMINI_API_KEY) {

    console.error(
        'ERROR: GEMINI_API_KEY tidak ditemukan di file .env'
    );

    process.exit(1);
}

// Inisialisasi Gemini AI
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

// Model Gemini
const GEMINI_MODEL = 'gemini-1.5-flash';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Endpoint chatbot
app.post('/api/chat', async (req, res) => {

    const { conversation } = req.body;

    try {

        // Validasi conversation
        if (
            !conversation ||
            !Array.isArray(conversation) ||
            conversation.length === 0
        ) {

            return res.status(400).json({
                error: 'Conversation tidak valid'
            });
        }

        // Ambil pesan terakhir user
        const latestMessage =
            conversation[conversation.length - 1].text;

        // Request ke Gemini
        const response = await ai.models.generateContent({
            model: GEMINI_MODEL,
            contents: latestMessage
        });

        // Kirim hasil ke frontend
        res.status(200).json({
            result: response.text
        });

    } catch (e) {

        console.log('ERROR GEMINI:');
        console.log(e);

        // Quota habis
        if (e.status === 429) {

            return res.status(429).json({
                result:
                    'Quota Gemini API sedang habis. Silakan coba lagi nanti.'
            });
        }

        // Error umum
        res.status(500).json({
            result:
                'Terjadi kesalahan pada server.'
        });
    }
});

// Jalankan server
const PORT = 3000;

app.listen(PORT, () => {

    console.log(
        `Server ready on http://localhost:${PORT}`
    );
});