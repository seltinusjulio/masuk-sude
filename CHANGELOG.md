# Changelog

Semua perubahan penting pada proyek **Masuk Sude** dicatat di berkas ini.

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan penomoran versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).

## [Unreleased]

## [1.0.0] - 2026-11-28

### Ditambahkan
- **Edisi Desktop Windows Portabel (Tauri v2)**: Aplikasi `.exe` portabel tanpa instalasi dengan dialog simpan native Windows dan font lokal bawaan (100% offline murni).
- **Workflow Rilis Otomatis GitHub Actions**: Pipeline otomatis untuk membangun `.exe` & `.zip` portabel Windows, membuat `SHA256SUMS.txt`, dan memublikasikan GitHub Release dengan catatan dari `CHANGELOG.md`.
- **Alat Verifikasi Kestabilan**: Pengujian otomatis Vitest + Testing Library (24+ tes) dan analisis statis Oxlint via `npm run check`.
- **Deploy GitHub Pages Otomatis**: Dukungan subpath otomatis untuk Vite & PWA di GitHub Pages.
- **Bingkai Foto Presisi Tanpa Letterbox**: Pratinjau langsung Canvas 2D dengan mode latar blur, solid, gradien, dan transparan, kontrol rotasi kelipatan 90° sebelum penyesuaian rasio, tombol kembalikan ke posisi tengah, undo/redo + pintasan keyboard (`Ctrl+Z`, `Ctrl+Y`, `Delete`), serta ekspor satuan maupun batch ZIP.

### Diperbaiki
- Kebocoran state stack `CanvasRenderingContext2D` (`save`/`restore`) dan pembersihan memori `ObjectURL` saat gambar dihapus atau gagal dimuat.
- Penggantian dialog bawaan peramban (`window.confirm`) dengan modal konfirmasi di dalam aplikasi.
- Penghapusan ketergantungan Google Fonts CDN agar tipografi tetap utuh saat benar-benar offline.
