import fs from 'node:fs';
import path from 'node:path';

const rawInput = process.argv[2] || '';
const version = rawInput.replace(/^v/i, '').trim();

if (!/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) {
  console.error('Gunakan format SemVer yang valid. Contoh: npm run release:prepare -- 1.1.0');
  process.exit(1);
}

const root = process.cwd();
const today = new Date().toISOString().slice(0, 10);

// 1. Update package.json
const pkgPath = path.join(root, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.version = version;
fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');

// 2. Update src-tauri/tauri.conf.json
const tauriConfPath = path.join(root, 'src-tauri', 'tauri.conf.json');
if (fs.existsSync(tauriConfPath)) {
  const tauriConf = JSON.parse(fs.readFileSync(tauriConfPath, 'utf8'));
  tauriConf.version = version;
  fs.writeFileSync(tauriConfPath, `${JSON.stringify(tauriConf, null, 2)}\n`, 'utf8');
}

// 3. Update src-tauri/Cargo.toml (only [package] version)
const cargoPath = path.join(root, 'src-tauri', 'Cargo.toml');
if (fs.existsSync(cargoPath)) {
  const cargo = fs.readFileSync(cargoPath, 'utf8');
  const updatedCargo = cargo.replace(
    /(\[package\][\s\S]*?\nversion\s*=\s*")[^"]+(")/,
    `$1${version}$2`
  );
  fs.writeFileSync(cargoPath, updatedCargo, 'utf8');
}

// 4. Promote [Unreleased] in CHANGELOG.md if version section does not exist yet
const changelogPath = path.join(root, 'CHANGELOG.md');
if (fs.existsSync(changelogPath)) {
  const changelog = fs.readFileSync(changelogPath, 'utf8');
  const versionHeadingRegex = new RegExp(`^##\\s+\\[${version.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]`, 'm');
  if (!versionHeadingRegex.test(changelog)) {
    const updatedChangelog = changelog.replace(
      /^##\s+\[Unreleased\]\s*$/m,
      `## [Unreleased]\n\n## [${version}] - ${today}`
    );
    fs.writeFileSync(changelogPath, updatedChangelog, 'utf8');
  }
}

console.log(`Versi disinkronkan ke ${version} (package.json, tauri.conf.json, Cargo.toml, CHANGELOG.md).`);
console.log('Langkah rilis berikutnya:');
console.log(`  git add -A && git commit -m "chore(release): v${version}"`);
console.log(`  git tag v${version} && git push origin main --tags`);
