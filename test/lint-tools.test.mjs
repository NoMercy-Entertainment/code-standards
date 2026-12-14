// Tests that lint.yml never writes a downloaded tool into the workspace, and that the php job exists.
// Run: node --test test/lint-tools.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const lint = read('.github/workflows/lint.yml');

test('every download in lint.yml lands in RUNNER_TEMP, never in the workspace', () => {
	const downloads = lint.split('\n').filter((line) => /\b(curl|wget)\b/.test(line));
	assert.ok(downloads.length > 0, 'the kotlin job downloads ktlint');

	for (const line of downloads) {
		assert.match(line, /RUNNER_TEMP/, `download writes outside RUNNER_TEMP: ${line.trim()}`);
	}
});

test('no step makes a bare file in the workspace executable', () => {
	for (const line of lint.split('\n').filter((text) => /chmod \+x/.test(text))) {
		assert.match(line, /RUNNER_TEMP/, `chmod on a workspace file: ${line.trim()}`);
	}
});

test('no step runs a tool from the workspace root', () => {
	assert.doesNotMatch(lint, /^\s*(run: )?\.\/ktlint\b/m);
});

test('the php job runs pint with the standard config and keeps tools in RUNNER_TEMP', () => {
	assert.match(lint, /^ {4}php:\n {8}if: \$\{\{ inputs\.php \}\}/m);
	assert.match(lint, /pint"? --test --config pint\.json/);
	assert.match(lint, /RUNNER_TEMP\/pint/);
});

test('php/pint.json is the Laravel preset with tabs left to the editorconfig', () => {
	const pint = JSON.parse(read('php/pint.json'));
	assert.equal(pint.preset, 'laravel');
	assert.equal(pint.rules.indentation_type, false);
});
