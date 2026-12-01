# 🗳️ eOSIS SMAN 3 Tumijajar - Sistem Pemilihan OSIS Online Real-Time

Aplikasi e-Voting Pemilihan Ketua dan Wakil Ketua OSIS modern, aman, transparan, dan real-time yang dirancang khusus untuk lingkungan sekolah. Didukung penuh oleh **Firebase Firestore** untuk sinkronisasi instan lintas jutaan perangkat dan siap di-deploy ke **Vercel / Custom Domain** tanpa konfigurasi server backend tambahan.

---

## 🚀 Fitur Unggulan

- **Sinkronisasi Real-Time Firebase Firestore**: Setiap suara masuk, perubahan status pemilihan, dan pembaruan data DPT langsung tersinkron secara atomik (Firestore Transaction & `increment`) ke seluruh perangkat siswa, panitia, dan layar Quick Count secara real-time.
- **Multi-Role & Akun Panitia**: Akses Super Admin, Ketua Panitia, Pembina OSIS, Saksi MPK, dan Anggota Panitia.
- **Kompatibilitas Lifetime Backup .JSON**: Cadangkan dan pulihkan seluruh basis data sistem kapan saja dalam format `.json`.
- **OCR Vision AI**: Pembacaan otomatis data DPT siswa dan guru dari berkas foto / scan absen (saat dijalankan bersama server Express dengan `GEMINI_API_KEY`).
- **Bilik Suara Rahasia & Transaksional**: Pencegahan suara ganda tingkat database menggunakan Firestore Transaction agar akumulasi suara akurat di banyak perangkat secara bersamaan.
- **Quick Count & Berita Acara Otomatis**: Hasil pemilihan dapat dipantau langsung dan berita acara resmi siap cetak / unduh PDF.

---

## 🌐 Deploy ke GitHub, Vercel & Custom Domain

### Langkah 1: Push ke GitHub
```bash
git add .
git commit -m "feat: eOSIS real-time Firebase Firestore siap custom domain"
git push origin main
```

### Langkah 2: Deploy di Vercel
1. Buka [Vercel Dashboard](https://vercel.com/dashboard) dan klik **Add New > Project**.
2. Pilih repositori GitHub Anda.
3. Vercel otomatis mendeteksi framework **Vite** dan konfigurasi [`vercel.json`](./vercel.json).
4. Tidak perlu environment variable database manual — konfigurasi Firebase Firestore sudah terintegrasi langsung dari `firebase-applet-config.json`.
5. Klik **Deploy**.

### Langkah 3: Menghubungkan Custom Domain Sekolah
1. Di halaman proyek Vercel Anda, buka **Settings > Domains**.
2. Masukkan domain atau subdomain sekolah (misal: `osis.sman3tumijajar.sch.id`).
3. Arahkan CNAME / A Record DNS sesuai petunjuk Vercel hingga SSL/HTTPS aktif.
4. *(Penting)* Jika Anda mengaktifkan domain baru untuk autentikasi Google di masa mendatang, tambahkan custom domain tersebut ke **Firebase Console > Authentication > Settings > Authorized Domains**.

---

## 💾 Pencadangan & Pemulihan Database (.JSON)

1. Buka menu **Pengaturan** di dashboard Admin (`/admin/pengaturan`).
2. Masuk ke bagian **Cadangkan & Pulihkan Arsip Data (Lifetime Backup)**.
3. Klik **Unduh Cadangan (.json)** untuk mengekspor seluruh koleksi database.
4. Untuk memulihkan, klik **Pulihkan File Database (.json)** dan pilih file `.json` cadangan. Data akan langsung dipulihkan secara permanen ke Firebase Firestore dan tersinkron real-time ke semua perangkat.

---

## 💻 Menjalankan di Komputer Lokal

```bash
npm install
npm run dev
npm run build
```

Aplikasi dapat diakses di `http://localhost:3000`.
