#!/usr/bin/env node
/**
 * Verify a Design Pattern Academy lesson against its reference solution.
 *
 *   node .claude/skills/add-lesson/scripts/verify.js <id> <solution.ts> [mutations.json]
 *
 * 1. the starting scaffold fails step 1 without crashing
 * 2. the reference solution passes every step
 * 3. what the panel logs is exactly what `node <solution.ts>` prints
 * 4. the solution type-checks under the tsconfig + globals the extension scaffolds
 * 5. every mutation (a mistake a learner might make) is caught by a CHECK
 *
 * mutations.json: [{ "label": "...", "find": "...", "replace": "...",
 *                    "regex": false, "flags": "", "expectFatal": false }]
 * Mutations apply to the solution above its `// -- try it out` line, so demo code
 * crashing can't pass for a check doing its job.
 */
'use strict';

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '../../../..');
const [id, solutionPath, mutationsPath] = process.argv.slice(2);
if (!id || !solutionPath) {
  console.error('usage: node verify.js <exercise-id> <solution.ts> [mutations.json]');
  process.exit(2);
}

const { runChecks } = require(path.join(ROOT, 'src/checker.js'));
const def = require(path.join(ROOT, 'exercises', id + '.js'));
const source = fs.readFileSync(solutionPath, 'utf8');

let failures = 0;
const ok = (m) => console.log('  ok    ' + m);
const fail = (m) => { failures++; console.log('  FAIL  ' + m); };

function firstFailure(report) {
  const i = report.steps.findIndex((s) => s.reached && !s.passed);
  if (i < 0) return null;
  const check = report.steps[i].checks.find((c) => !c.pass);
  return { step: i + 1, title: report.steps[i].title, check };
}

// 1. scaffold ---------------------------------------------------------------
const scaffold = runChecks(def, def.scaffold || '');
if (scaffold.fatal) fail('the scaffold crashes: ' + scaffold.error);
else if (!scaffold.steps.length || scaffold.steps[0].passed) fail('the scaffold already passes step 1');
else ok('scaffold fails step 1 cleanly');

// 2. full marks -------------------------------------------------------------
const report = runChecks(def, source);
if (report.fatal) {
  fail('the solution crashes: ' + report.error);
} else {
  const f = firstFailure(report);
  if (f) fail(`step ${f.step} "${f.title}": ${f.check ? f.check.name + ' — ' + f.check.message : 'no checks'}`);
  else ok(`solution passes all ${report.steps.length} steps`);
}

// 3. panel output == node output -------------------------------------------
const run = spawnSync(process.execPath, [solutionPath], { encoding: 'utf8' });
if (run.status !== 0) {
  fail(`node ${solutionPath} exited ${run.status}: ${(run.stderr || '').trim().split('\n')[0]}`);
} else if (!report.fatal) {
  const node = run.stdout.replace(/\r\n/g, '\n').replace(/\n$/, '');
  const panel = report.logs.join('\n');
  if (node === panel) {
    ok('checker logs match what node prints');
  } else {
    fail('checker logs differ from node. Usually Node wrapping a long array/object onto ' +
      'several lines (the checker never wraps): log something shorter.');
    console.log('        node:\n' + node.replace(/^/gm, '          '));
    console.log('        panel:\n' + panel.replace(/^/gm, '          '));
  }
}

// 4. type-check under the learner's config ----------------------------------
const ext = fs.readFileSync(path.join(ROOT, 'extension.js'), 'utf8');
const literal = (name) => {
  const m = ext.match(new RegExp('const ' + name + ' = `([\\s\\S]*?)`;\\r?\\n'));
  return m && m[1].replace(/\\`/g, '`');
};
const tsconfig = literal('TSCONFIG');
const globals = literal('GLOBALS');
if (!tsconfig || !globals) {
  fail('could not read TSCONFIG / GLOBALS from extension.js');
} else {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dpa-verify-'));
  try {
    fs.writeFileSync(path.join(tmp, 'tsconfig.json'), tsconfig);
    fs.writeFileSync(path.join(tmp, 'dpa-globals.d.ts'), globals);
    fs.mkdirSync(path.join(tmp, id));
    fs.writeFileSync(path.join(tmp, id, id + '.ts'), source);
    const tsc = spawnSync(`npx -y -p typescript tsc --noEmit -p "${tmp}"`,
      { shell: true, encoding: 'utf8' });
    if (tsc.status === 0) ok('type-checks under the scaffolded tsconfig (strict, ES2020, no @types)');
    else fail('type errors:\n' + (tsc.stdout + tsc.stderr).trim().replace(/^/gm, '          '));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

// 5. mutations ---------------------------------------------------------------
if (mutationsPath) {
  const mutations = JSON.parse(fs.readFileSync(mutationsPath, 'utf8'));
  const marker = source.indexOf('// -- try it out');
  const base = marker >= 0 ? source.slice(0, marker) : source;
  if (marker < 0) {
    console.log('  note  no "// -- try it out" line in the solution: demo code stays in, so a ' +
      'crash there can hide a missing check');
  }
  for (const m of mutations) {
    const pattern = m.regex ? new RegExp(m.find, m.flags || '') : m.find;
    const found = m.regex ? pattern.test(base) : base.includes(pattern);
    if (!found) {
      fail(`mutation "${m.label}": find text is not in the solution (above the try-it-out line)`);
      continue;
    }
    const mutated = m.regex ? base.replace(pattern, m.replace) : base.replace(pattern, () => m.replace);
    const r = runChecks(def, mutated);
    if (r.fatal) {
      if (m.expectFatal) ok(`fatal as intended "${m.label}": ${r.error}`);
      else fail(`mutation "${m.label}" crashed the file instead of failing a check: ${r.error}`);
      continue;
    }
    const f = firstFailure(r);
    if (!f) fail(`mutation "${m.label}" was NOT caught`);
    else ok(`caught "${m.label}" at step ${f.step}: ${f.check ? f.check.message : '(no checks)'}`);
  }
}

console.log(failures ? `\n${failures} problem(s).` : '\nAll good.');
process.exitCode = failures ? 1 : 0;
