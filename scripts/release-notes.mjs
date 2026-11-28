import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  let versionArg = '';
  let outputPath = 'release-notes.md';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--output' || arg === '-o') {
      outputPath = argv[i + 1] || outputPath;
      i += 1;
    } else if (!arg.startsWith('-') && !versionArg) {
      versionArg = arg;
    }
  }

  return { versionArg, outputPath };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractSection(markdown, heading) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const startPattern = new RegExp(`^##\\s+\\[${escapeRegex(heading)}\\](?:\\s|$)`);
  const nextSectionPattern = /^##\s+\[/;

  let capturing = false;
  const collected = [];

  for (const line of lines) {
    if (!capturing) {
      if (startPattern.test(line)) {
        capturing = true;
      }
      continue;
    }

    if (nextSectionPattern.test(line)) {
      break;
    }
    collected.push(line);
  }

  return collected.join('\n').trim();
}

const { versionArg, outputPath } = parseArgs(process.argv.slice(2));
const rawVersion = (versionArg || process.env.RELEASE_VERSION || '').replace(/^v/i, '').trim();

const changelogPath = path.resolve(process.cwd(), 'CHANGELOG.md');
const changelog = fs.existsSync(changelogPath) ? fs.readFileSync(changelogPath, 'utf8') : '';

let notes = '';
if (rawVersion) {
  notes = extractSection(changelog, rawVersion);
}
if (!notes) {
  notes = extractSection(changelog, 'Unreleased');
}
if (!notes) {
  notes = `Rilis portabel **Masuk Sude ${rawVersion ? `v${rawVersion}` : ''}** untuk Windows (64-bit, offline murni).`;
}

const portableGuide = [
  '---',
  '### Cara Menjalankan (Windows Portabel — Tanpa Instalasi)',
  '1. Unduh berkas `Masuk-Sude-*-windows-x64-portable.exe` (langsung jalan) atau versi `.zip`.',
  '2. Klik dua kali berkas `.exe` — tidak perlu instalasi, berjalan **100% offline** (memanfaatkan WebView2 bawaan Windows 10/11).',
  '3. Jika Windows SmartScreen muncul pada pembukaan pertama, klik **More info → Run anyway**.',
  '4. Cocokkan hash file pada `SHA256SUMS.txt` jika ingin memverifikasi integritas unduhan.',
].join('\n');

const finalBody = `${notes}\n\n${portableGuide}\n`;

fs.writeFileSync(path.resolve(process.cwd(), outputPath), finalBody, 'utf8');
console.log(`Release notes berhasil ditulis ke ${outputPath} (versi: ${rawVersion || 'Unreleased'}).`);
