import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Enable CORS for all origins (Custom Domains, Localhost, AI Studio Previews)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// High body limit to allow image and PDF uploads for Gemini OCR
app.use(express.json({ limit: '60mb' }));
app.use(express.urlencoded({ limit: '60mb', extended: true }));

// Initialize Google GenAI SDK
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

/**
 * Gemini AI Vision OCR Endpoint for Extracting Student Lists
 * Supports Images (JPG, PNG, WEBP), PDFs, and Text from school rosters/attendance sheets
 */
app.post('/api/gemini/ocr-students', async (req, res) => {
  try {
    const { fileData, mimeType, defaultClassName, textContent } = req.body;

    if (!fileData && !textContent) {
      return res.status(400).json({
        success: false,
        error: 'File dokumen atau gambar harus disertakan untuk proses OCR.',
      });
    }

    const parts: any[] = [];

    if (fileData && mimeType) {
      parts.push({
        inlineData: {
          mimeType,
          data: fileData,
        },
      });
    }

    let userPrompt = `Dokumen terlampir adalah daftar hadir / absensi / buku induk / lembar data siswa sekolah.
Tolong ekstrak seluruh nama siswa secara lengkap dan detail baris per baris.`;

    if (defaultClassName) {
      userPrompt += `\nKelas default tujuan: "${defaultClassName}". Jika tertera nama kelas spesifik pada dokumen atau tabel, gunakan kelas yang tertera; jika tidak, gunakan "${defaultClassName}".`;
    }

    if (textContent) {
      userPrompt += `\n\nIsi Teks Mentah / Tambahan Dokumen:\n${textContent}`;
    }

    parts.push({ text: userPrompt });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: { parts },
      config: {
        systemInstruction: `Anda adalah pakar AI Vision OCR Ultra-Tinggi berstandar industri khusus dokumen absensi, daftar siswa, formulir sekolah, dan tabel DPT di Indonesia.

PRINSIP EKSTRAKSI DATA:
1. Baca secara sangat teliti setiap baris nama siswa, baik dari tabel cetak, tulisan tangan, foto miring, bayangan, maupun foto remang-remang/kurang cahaya.
2. Bersihkan nomor urut (contoh: "1.", "02 ", "3)"), tanda centang/paraf (v, x), kode kehadiran (H, S, I, A), dan catatan pinggir.
3. Koreksi huruf kapital pada awal kata (Title Case) dan perbaiki salah ketik/OCR ejaan nama Indonesia yang umum.
4. Jangan pernah melewatkan siswa di bagian bawah lembaran atau halaman yang terpotong.
5. Abaikan baris kepala surat (KOP), nama wali kelas, kepala sekolah, dan petunjuk pengisian.
6. Kembalikan data dalam format JSON sesuai schema.`,
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            students: {
              type: Type.ARRAY,
              description: 'Daftar nama siswa pemilih yang berhasil diekstrak secara akurat',
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: 'Nama lengkap siswa (Title Case, tanpa nomor urut)',
                  },
                  class_name: {
                    type: Type.STRING,
                    description: 'Nama kelas siswa jika terdeteksi atau kelas target',
                  },
                  nisn: {
                    type: Type.STRING,
                    description: 'Nomor NISN jika tertera di dokumen (atau kosong)',
                  },
                  birth_date: {
                    type: Type.STRING,
                    description: 'Tanggal lahir format YYYY-MM-DD jika tertera (atau kosong)',
                  },
                },
                required: ['name'],
              },
            },
            detected_class: {
              type: Type.STRING,
              description: 'Nama kelas yang terdeteksi dari kop atau judul dokumen',
            },
            total_detected: {
              type: Type.INTEGER,
              description: 'Total jumlah siswa yang berhasil diekstrak',
            },
            notes: {
              type: Type.STRING,
              description: 'Catatan ringkas kualitas pembacaan OCR AI',
            },
          },
          required: ['students'],
        },
      },
    });

    const resultText = response.text || '{}';
    const parsedData = JSON.parse(resultText);

    return res.json({
      success: true,
      data: parsedData,
    });
  } catch (error: any) {
    console.error('Error during Gemini OCR processing:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Terjadi kendala saat memproses dokumen dengan Gemini AI.',
    });
  }
});

/**
 * Gemini AI Vision OCR Endpoint for Extracting Staff & Teachers (Guru / Warga Sekolah)
 */
app.post('/api/gemini/ocr-staff', async (req, res) => {
  try {
    const { fileData, mimeType, defaultRoleTitle, textContent } = req.body;

    if (!fileData && !textContent) {
      return res.status(400).json({
        success: false,
        error: 'File dokumen atau gambar harus disertakan untuk proses OCR.',
      });
    }

    const parts: any[] = [];

    if (fileData && mimeType) {
      parts.push({
        inlineData: {
          mimeType,
          data: fileData,
        },
      });
    }

    let userPrompt = `Dokumen terlampir adalah daftar nama guru, staf tata usaha, dan pegawai sekolah.
Tolong ekstrak seluruh nama guru dan jabatannya secara lengkap dan detail.`;

    if (defaultRoleTitle) {
      userPrompt += `\nJabatan default: "${defaultRoleTitle}". Jika tertera jabatan spesifik, gunakan jabatan tersebut; jika tidak, gunakan "${defaultRoleTitle}".`;
    }

    if (textContent) {
      userPrompt += `\n\nIsi Teks Mentah / Tambahan Dokumen:\n${textContent}`;
    }

    parts.push({ text: userPrompt });

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: { parts },
      config: {
        systemInstruction: `Anda adalah pakar AI Vision OCR Ultra-Tinggi berstandar industri khusus membaca dokumen daftar guru, staf sekolah, dan tenaga kependidikan di Indonesia.

PRINSIP EKSTRAKSI DATA:
1. Baca dengan sangat teliti setiap baris nama guru dan staf.
2. Pertahankan gelar akademik resmi (misal: S.Pd, M.Pd, S.Kom, S.Ag, M.Si, Drs., Dra., Hj., H., dsb).
3. Bersihkan nomor urut angka dan tanda paraf.
4. Identifikasi jabatan (Kepala Sekolah, Guru, Tata Usaha, Petugas Kebersihan, Satpam, dll) bila tertulis di kolom sebelah nama.
5. Kembalikan data dalam format JSON sesuai schema.`,
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            staff: {
              type: Type.ARRAY,
              description: 'Daftar nama guru / warga sekolah yang berhasil diekstrak',
              items: {
                type: Type.OBJECT,
                properties: {
                  name: {
                    type: Type.STRING,
                    description: 'Nama lengkap beserta gelar (Title Case)',
                  },
                  role_title: {
                    type: Type.STRING,
                    description: 'Jabatan atau posisi guru/warga sekolah',
                  },
                  nip: {
                    type: Type.STRING,
                    description: 'NIP jika tertera (atau kosong)',
                  },
                },
                required: ['name'],
              },
            },
            total_detected: {
              type: Type.INTEGER,
              description: 'Total jumlah warga sekolah yang berhasil diekstrak',
            },
            notes: {
              type: Type.STRING,
              description: 'Catatan ringkas kualitas pembacaan OCR AI',
            },
          },
          required: ['staff'],
        },
      },
    });

    const resultText = response.text || '{}';
    const parsedData = JSON.parse(resultText);

    return res.json({
      success: true,
      data: parsedData,
    });
  } catch (error: any) {
    console.error('Error during Gemini OCR staff processing:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Terjadi kendala saat memproses dokumen dengan Gemini AI.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        host: '0.0.0.0',
        port: PORT,
        watch: {
          ignored: (filePath: string) => {
            return (
              filePath.endsWith('.json') ||
              (!filePath.includes('/src/') && !filePath.includes('index.html'))
            );
          },
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`⚡ eOSIS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
