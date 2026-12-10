#!/usr/bin/env node
/**
 * Test, bump, and package the Design Pattern Academy VSIX.
 *
 *   node .claude/skills/add-lesson/scripts/ship.js --bump <major|minor|patch|none>
 *        [--profile "Design Patterns"] [--keep-old]
 *
 * Installing is deliberately NOT done here: it writes VS Code's per-profile
 * extension list under %APPDATA%, which a sandboxed agent shell may not reach.
 * The script prints the install command for the user's own terminal instead.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../../../..');
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : dflt;
};
const bump = opt('--bump');
const profile = opt('--profile', 'Design Patterns');
const keepOld = args.includes('--keep-old');

if (!['major', 'minor', 'patch', 'none'].includes(bump)) {
  console.error('usage: node ship.js --bump <major|minor|patch|none> [--profile "<name>"] [--keep-old]');
  process.exit(2);
}

// 1. tests first, so a broken lesson never gets a version number -----------
const tests = spawnSync(process.execPath, [path.join(ROOT, 'test/run-tests.js')], { stdio: 'inherit' });
if (tests.status !== 0) {
  console.error('\nTests failed: nothing bumped or packaged.');
  process.exit(1);
}

// 2. bump ---------------------------------------------------------------------
const pkgPath = path.join(ROOT, 'package.json');
const original = fs.readFileSync(pkgPath, 'utf8');
const pkg = JSON.parse(original);
let version = pkg.version;
if (bump !== 'none') {
  const [maj, min, pat] = version.split('.').map(Number);
  version = bump === 'major' ? `${maj + 1}.0.0`
    : bump === 'minor' ? `${maj}.${min + 1}.0`
    : `${maj}.${min}.${pat + 1}`;
  // Edit the text rather than re-serialising, so the file's formatting survives.
  fs.writeFileSync(pkgPath, original.replace(/("version"\s*:\s*")[^"]+(")/, `$1${version}$2`));
  console.log(`\nversion ${pkg.version} -> ${version}`);
}

// 3. package --------------------------------------------------------------------
const pack = spawnSync('npx -y @vscode/vsce package --allow-missing-repository --skip-license',
  { cwd: ROOT, shell: true, stdio: 'inherit' });
const vsix = path.join(ROOT, `${pkg.name}-${version}.vsix`);
if (pack.status !== 0 || !fs.existsSync(vsix)) {
  fs.writeFileSync(pkgPath, original);
  console.error('\nPackaging failed: package.json restored.');
  process.exit(1);
}

// 4. drop older builds (gitignored artifacts) -----------------------------------
if (!keepOld) {
  for (const f of fs.readdirSync(ROOT)) {
    if (f.startsWith(pkg.name + '-') && f.endsWith('.vsix') && path.join(ROOT, f) !== vsix) {
      fs.rmSync(path.join(ROOT, f));
      console.log('removed old build ' + f);
    }
  }
}

console.log(`\nPackaged ${vsix}\n\nInstall into the "${profile}" profile, from the user's terminal:\n`);
console.log(`code --install-extension "${vsix}" --profile "${profile}" --force`);
console.log(`code --list-extensions --show-versions --profile "${profile}"`);
