// Tests for scripts/extract-rules.mjs: it lists every rule the source files carry.
// The fixtures under test/fixtures/sources are made up.
// Run: node --test test/extract-rules.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { extractRules } from '../scripts/lib/extractors.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const fixtures = path.join(root, 'test', 'fixtures', 'sources');

const config = {
  sources: [
    {
      id: 'demo',
      root: '${DEMO}',
      files: [
        { path: 'app.editorconfig', kind: 'editorconfig' },
        { path: 'other.editorconfig', kind: 'editorconfig' },
        { path: 'demo.props', kind: 'props' },
        { path: 'detekt.yml', kind: 'detekt' },
        { path: 'demo.md', kind: 'bar', section: 'Quality Bar' },
        { path: 'demo.eslint.ts', kind: 'eslint' },
        { path: 'plugin.ts', kind: 'strict-plugin' },
        { path: 'tsconfig.json', kind: 'tsconfig' },
        { path: 'oxlintrc.json', kind: 'oxlint' },
        { path: 'analyzers', kind: 'analyzers' },
      ],
    },
  ],
};

const rules = extractRules(config, { DEMO: fixtures });
const byId = new Map(rules.map((rule) => [rule.id, rule]));

test('every rule has a unique id, a language and at least one source with a line', () => {
  assert.equal(byId.size, rules.length);

  for (const rule of rules) {
    assert.ok(rule.language, rule.id);
    assert.ok(rule.sources.length > 0, rule.id);
    assert.match(rule.sources[0].file, /^demo\//);
    assert.ok(rule.sources[0].line >= 1, rule.id);
  }
});

test('editorconfig: a key shared by two files is one rule with two sources', () => {
  const rule = byId.get('cs.csharp_style_var_elsewhere');
  assert.equal(rule.sources.length, 2);
  assert.deepEqual(rule.sources.map((source) => source.file), ['demo/app.editorconfig', 'demo/other.editorconfig']);
  assert.equal(rule.sources[0].line, 6);
});

test('editorconfig: whitespace keys are grouped by language', () => {
  assert.ok(byId.has('ws.typescript.indent_size'));
  assert.ok(byId.has('ws.typescript.charset'));
});

test('editorconfig: a naming rule is one rule, its style and symbols are not', () => {
  assert.ok(byId.has('cs.naming.interfaces_rule'));
  assert.equal([...byId.keys()].filter((id) => id.includes('i_style')).length, 0);
});

test('editorconfig: diagnostics are rules, a path-scoped one is its own rule', () => {
  assert.ok(byId.has('diag.IDE0005'));
  assert.ok(byId.has('diag.IDE0005@src/Special/**.cs'));
});

test('editorconfig: ReSharper highlights collapse into one rule', () => {
  const rule = byId.get('cs.resharper-highlights');
  assert.equal(rule.sources.length, 1);
  assert.match(rule.title, /2 keys/);
});

test('props: only the listed properties are rules', () => {
  assert.ok(byId.has('props.TreatWarningsAsErrors'));
  assert.ok(byId.has('props.Nullable'));
  assert.equal(byId.has('props.Version'), false);
});

test('detekt: rules, their state and the build settings', () => {
  assert.ok(byId.has('kt.detekt.build.maxIssues'));
  assert.equal(byId.get('kt.detekt.complexity.LongMethod').state, 'on');
  assert.equal(byId.get('kt.detekt.complexity.MethodOverloading').state, 'off');
});

test('bar: bullets of the section, nested headings included, the next section excluded', () => {
  assert.ok(byId.has('bar.keep-it-small'));
  assert.ok(byId.has('bar.name-things-well'));
  assert.ok(byId.has('bar.test-the-shape'));
  assert.equal(byId.has('bar.commit-often'), false);
  assert.equal(byId.get('bar.keep-it-small').sources[0].line, 5);
});

test('bar: a bullet without a bold title is a rule named by its first words', () => {
  const plain = { sources: [{ id: 'demo', root: '${DEMO}', files: [{ path: 'plain.md', kind: 'bar', section: 'Bar' }] }] };
  const found = extractRules(plain, { DEMO: fixtures }).map((rule) => rule.id);
  assert.deepEqual(found, ['bar.a-test-must-fail-for-the-right-reason']);
});

test('eslint: error keys are rules, off keys are not, custom rules drop their plugin prefix', () => {
  assert.ok(byId.has('ts.eslint.no-nested-ternary'));
  assert.ok(byId.has('ts.eslint.vue/html-indent'));
  assert.ok(byId.has('ts.custom.body-shape'));
  assert.equal(byId.has('ts.eslint.no-undef'), false);
  assert.equal(byId.has('ts.eslint.no-restricted-syntax'), false);
});

test('eslint: a no-restricted-syntax message is a rule', () => {
  assert.ok(byId.has('ts.syntax.join-lists-with-merge-a-b'));
});

test('strict plugin: its rule names merge with the same custom rule in an eslint config', () => {
  assert.equal(byId.get('ts.custom.body-shape').sources.length, 2);
  assert.ok(byId.has('ts.custom.max-call-nesting'));
});

test('a config that registers its own rules lists them', () => {
  const registry = { sources: [{ id: 'demo', root: '${DEMO}', files: [{ path: 'registry.ts', kind: 'eslint-plugin-map' }] }] };
  const found = extractRules(registry, { DEMO: fixtures }).map((rule) => rule.id);
  assert.deepEqual(found, ['ts.custom.quote-style']);
});

test('tsconfig: only switched-on compiler options are rules', () => {
  assert.ok(byId.has('ts.tsconfig.strict'));
  assert.ok(byId.has('ts.tsconfig.noUncheckedIndexedAccess'));
  assert.equal(byId.has('ts.tsconfig.target'), false);
});

test('oxlint and analyzers', () => {
  assert.ok(byId.has('ts.oxlint.correctness'));
  assert.ok(byId.has('diag.DM0001'));
  assert.ok(byId.has('diag.DM0002'));
  assert.equal(byId.has('diag.RS9999'), false);
});

test('the extractor never leaks a local path into a rule', () => {
  assert.equal(JSON.stringify(rules).includes(fixtures.replace(/\\/g, '/')), false);
  assert.equal(JSON.stringify(rules).includes('C:'), false);
});

test('the CLI writes the rule list and reports the count', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'code-standards-extract-'));
  const sources = path.join(dir, 'sources.json');
  const out = path.join(dir, 'source-rules.json');
  fs.writeFileSync(sources, JSON.stringify(config));
  const result = spawnSync(
    process.execPath,
    [path.join(root, 'scripts', 'extract-rules.mjs'), '--sources', sources, '--root', `DEMO=${fixtures}`, '--out', out],
    { encoding: 'utf8' },
  );
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, new RegExp(`extracted: ${rules.length} rules`));
  assert.equal(JSON.parse(fs.readFileSync(out, 'utf8')).rules.length, rules.length);
});

test('the CLI refuses an unknown root name', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'code-standards-extract-'));
  const sources = path.join(dir, 'sources.json');
  fs.writeFileSync(sources, JSON.stringify(config));
  const result = spawnSync(process.execPath, [path.join(root, 'scripts', 'extract-rules.mjs'), '--sources', sources, '--out', path.join(dir, 'x.json')], {
    encoding: 'utf8',
  });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /no --root for DEMO/);
});
