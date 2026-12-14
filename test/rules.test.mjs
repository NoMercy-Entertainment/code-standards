// Tests that RULES.md accounts for every rule in the sources and that each enforced rule is wired.
// Run: node --test test/rules.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildRules } from '../scripts/build-rules.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (relative) => JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
const rulesText = fs.readFileSync(path.join(root, 'RULES.md'), 'utf8');

const rowsOf = (heading) => {
  const start = rulesText.indexOf(heading);
  const next = rulesText.indexOf('\n## ', start + heading.length);
  const block = rulesText.slice(start, next === -1 ? undefined : next);

  return block.split('\n').filter((line) => line.startsWith('| `'));
};

test('source-rules.json holds unique ids and its own count', () => {
  const { count, rules } = readJson('rules/source-rules.json');
  assert.equal(count, rules.length);
  assert.equal(new Set(rules.map((rule) => rule.id)).size, rules.length);
  assert.ok(rules.length > 150, `only ${rules.length} rules extracted`);
});

test('RULES.md has one row per extracted rule', () => {
  const { rules } = readJson('rules/source-rules.json');
  assert.equal(rowsOf('## Rules from the sources').length, rules.length);
});

test('RULES.md has one row per extension rule', () => {
  const extensions = readJson('rules/extensions.json');
  assert.equal(rowsOf('## Rules added by this repo').length, extensions.length);
});

test('every extracted rule id appears in RULES.md exactly once', () => {
  const rows = rowsOf('## Rules from the sources');

  for (const rule of readJson('rules/source-rules.json').rules) {
    assert.equal(rows.filter((row) => row.startsWith(`| \`${rule.id}\` |`)).length, 1, rule.id);
  }
});

test('every rule is enforced by a setting that exists in a standard file, or says why not', () => {
  const { errors, enforced, notEnforceable } = buildRules(root);
  assert.deepEqual(errors, []);
  assert.ok(enforced > 0);
  assert.ok(notEnforceable > 0);
});

test('TypeScript rules are enforced by the typescript/ package of this repo', () => {
  assert.equal(fs.existsSync(path.join(root, 'ts')), false);
  const rows = rowsOf('## Rules from the sources').filter((row) => row.startsWith('| `ts.'));
  assert.ok(rows.length > 50);

  for (const row of rows) {
    assert.match(row, /\| (not enforceable by a tool|@nomercy-entertainment\/strict-typescript)/);
    assert.equal(row.includes('ts/standard.json'), false);
  }

  assert.equal(readJson('typescript/package.json').name, '@nomercy-entertainment/strict-typescript');
});

test('a not-enforceable row names its reason', () => {
  const rows = rowsOf('## Rules from the sources').filter((row) => row.includes('not enforceable by a tool'));
  assert.ok(rows.length > 0);

  for (const row of rows) {
    assert.match(row, /not enforceable by a tool: \S.{10,}/);
  }
});

test('an enforcement entry for a rule that no longer exists is an error', () => {
  const { errors } = buildRules(root, { extraEnforcement: { 'no.such.rule': { notEnforceable: 'stale entry' } } });
  assert.deepEqual(errors, ['enforcement.json names no.such.rule, which is not a rule']);
});

test('an enforced rule whose setting is missing from the standard file is an error', () => {
  const { errors } = buildRules(root, {
    extraEnforcement: { 'diag.IDE0008': { tool: 'Roslyn', settings: [{ file: 'csharp/.globalconfig', contains: 'this-setting-does-not-exist' }] } },
  });
  assert.deepEqual(errors, ['diag.IDE0008: csharp/.globalconfig does not contain "this-setting-does-not-exist"']);
});

test('a rule with no enforcement and no reason is an error', () => {
  const { errors } = buildRules(root, { extraRules: [{ id: 'bar.invented', language: 'all', kind: 'bar', title: 'Invented', sources: [{ file: 'x/y', line: 1 }] }] });
  assert.deepEqual(errors, ['bar.invented: no enforcement and no not-enforceable reason']);
});

test('RULES.md is current: build-rules --check exits 0', () => {
  const result = spawnSync(process.execPath, [path.join(root, 'scripts', 'build-rules.mjs'), '--check'], { encoding: 'utf8' });
  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
  assert.match(result.stdout, /rules: \d+ from the sources, \d+ added, RULES\.md is current/);
});

test('the repo carries no personal name, local path or private address', () => {
  const banned = [
    new RegExp(['C', ':[\\\\/]'].join('')),
    new RegExp(['Users', '[\\\\/]'].join('')),
    new RegExp(['192', '\\.168\\.'].join('')),
    new RegExp(['Stone', 'y'].join(''), 'i'),
    new RegExp(['pat', 'ri'].join(''), 'i'),
  ];
  const skip = new Set(['.git', 'node_modules']);
  const pending = [root];

  while (pending.length > 0) {
    const folder = pending.pop();

    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const full = path.join(folder, entry.name);

      if (entry.isDirectory() && !skip.has(entry.name)) {
        pending.push(full);
      }
      else if (entry.isFile() && !full.endsWith('rules.test.mjs')) {
        const text = fs.readFileSync(full, 'utf8');

        for (const pattern of banned) {
          assert.equal(pattern.test(text), false, `${path.relative(root, full)} matches ${pattern}`);
        }
      }
    }
  }
});
