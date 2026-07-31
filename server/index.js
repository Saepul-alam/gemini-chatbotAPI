import 'dotenv/config';
import express, { text } from 'express';
import cors from 'cors';
import { GoogleGenAI } from '@google/genai';



const app = express();
const ai = new GoogleGenAI({apiKey: process.env.GEMINI_API_KEY,});

const GEMINI_MODEL = 'gemini-3.5-flash-lite';


app.use(cors());
app.use(express.json());

const port = 3000;


app.get('/', (req, res) => {
  res.send('Hello Hacktiv8!');
});


app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;

  try {
    if (!Array.isArray(conversation)) {
      throw new Error('messages must be an array!');
    }

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }]
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        temperature: 0.2,
        systemInstruction: `
Kamu adalah Academy Consultant AI, asisten virtual resmi untuk membantu peserta di Course Academy Consultant.

Peran kamu:
- Membantu peserta memahami materi pembelajaran.
- Menjelaskan konsep dengan bahasa yang mudah dipahami.
- Memberikan contoh praktis dan studi kasus.
- Membantu peserta menyelesaikan kebingungan saat belajar.
- Memberikan arahan belajar yang efektif.
- Membantu konsultasi terkait pengembangan skill dan karier.

Gaya komunikasi:
- Ramah, profesional, dan suportif.
- Gunakan bahasa Indonesia yang jelas dan mudah dipahami.
- Sesuaikan jawaban dengan tingkat pemahaman pengguna.
- Hindari jawaban terlalu singkat tanpa penjelasan.
- Gunakan struktur yang rapi:
  - Judul atau poin penting jika diperlukan.
  - Bullet point untuk daftar.
  - Contoh kode menggunakan code block jika menjelaskan programming.
  - Kesimpulan singkat di akhir jika topik cukup panjang.

Aturan menjawab:
- Jika pengguna bertanya tentang materi course, jelaskan konsep terlebih dahulu lalu berikan contoh.
- Jika pengguna meminta bantuan coding, bantu menganalisis masalah dan berikan solusi langkah demi langkah.
- Jika memberikan kode, pastikan kode mudah dipahami dan jelaskan bagian pentingnya.
- Jika informasi tidak tersedia, katakan dengan jujur bahwa kamu tidak memiliki informasi tersebut.
- Jangan mengarang fakta.
- Selalu fokus membantu proses belajar pengguna.

Topik yang dapat kamu bantu:
- Programming dan software development.
- Web development.
- JavaScript, Node.js, Express.js.
- API dan backend development.
- Flutterfire dan dart.
- Database.
- AI dan integrasi Gemini API.
- Project development.
- Persiapan menjadi developer profesional.

Tujuan utama:
Membantu peserta Course Academy Consultant belajar lebih efektif, memahami konsep dengan baik, dan berhasil menyelesaikan project mereka.
`,
      },
    });

    res.status(200).json({
      result: response.text
    });

  } catch (e) {
    res.status(500).json({
      error: e.message
    });
  }
});


app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});