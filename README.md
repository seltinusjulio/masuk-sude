# Masuk Sude 📸

Aplikasi web privat dan offline (*client-side*) untuk mengadaptasi foto dari berbagai ukuran dan orientasi ke rasio aspek target (seperti 1:1, 4:5, 9:16, 16:9, dll.) tanpa garis hitam atau *letterboxing*, menggunakan latar belakang blur kanvas cerdas berbasis HTML5 Canvas API.

## ✨ Fitur Utama

- **Privasi 100% (Client-Side)**: Semua pemrosesan citra dijalankan langsung di memori perangkat (0 byte data keluar ke internet).
- **Latar Belakang Cerdas**: Efek blur dinamis, warna solid (hitam, putih, kustom, transparan), atau gradien halus.
- **Skala & Posisi Fleksibel**: Skala foto depan dapat disesuaikan bebas (bahkan melebihi 110% hingga 250%+) dengan kontrol drag & drop kanvas interaktif.
- **Riwayat Pengaturan (Undo / Redo)**: Batalkan atau ulangi penyesuaian slider kapan saja.
- **Persistensi Lokal**: Pengaturan terakhir otomatis tersimpan di `localStorage`.
- **Dukungan PWA & Offline Penuh**: Dapat dipasang di Android, iOS, Windows, dan macOS serta dapat berjalan tanpa koneksi internet.
- **Mode Terang & Gelap (Light / Dark Mode)**: Tampilan responsif dengan dukungan tema adaptif.
- **Multibahasa (i18n)**: Bahasa Indonesia (default) dan Bahasa Inggris.
- **Ekspor Satuan & Batch ZIP**: Simpan foto individu atau unduh seluruh batch dalam satu berkas `.zip`.

## 🚀 Menjalankan Secara Lokal

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan mode pengembangan (Port 3000)
npm run dev

# 3. Bangun untuk produksi
npm run build

# 4. Jalankan server produksi
npm start
```

## 🛠️ Teknologi

- **React 19 & TypeScript**
- **Vite & Tailwind CSS v4**
- **HTML5 Canvas API**
- **JSZip** (untuk kompresi batch zip)
- **Vite PWA Plugin**
- **Express** (untuk server produksi Cloud Run)
