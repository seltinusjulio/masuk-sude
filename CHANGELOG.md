# Changelog

Semua perubahan penting pada proyek **Masuk Sude** dicatat di berkas ini.

Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/) dan penomoran versi mengikuti [Semantic Versioning](https://semver.org/lang/id/).

## [1.1.0](https://github.com/seltinusjulio/masuk-sude/compare/v1.0.0...v1.1.0) (2026-12-14)


### Fitur Baru

* add side-by-side layout support ([a4752d9](https://github.com/seltinusjulio/masuk-sude/commit/a4752d9b645f6d96ecec9fdaa0171ec977ee516d))
* initialize project structure for Masuk Sude ([50f18bb](https://github.com/seltinusjulio/masuk-sude/commit/50f18bb24c46aa1d5c1e27443b2d115516fc2a27))
* initialize Tauri for desktop support ([ae35562](https://github.com/seltinusjulio/masuk-sude/commit/ae35562e7390ced657f56a40cd8c5911868144ad))


### Perbaikan

* **pwa:** improve service worker registration and CI build stability ([0cdc466](https://github.com/seltinusjulio/masuk-sude/commit/0cdc466da4cbf07694a616a077b309f34c2d8efa))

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
