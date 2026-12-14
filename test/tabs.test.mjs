// Tests that the standard is tabs, display width 4. Run: node --test test/tabs.test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { parseEditorconfig } from '../scripts/lib/editorconfig.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

test('.editorconfig: every code section uses tabs with a display width of 4', () => {
	const text = read('.editorconfig');
	assert.match(text, /^indent_style = tab$/m);
	assert.match(text, /^indent_size = tab$/m);
	assert.match(text, /^tab_width = 4$/m);
	assert.doesNotMatch(text, /^indent_size = 2$/m);
});

test('.editorconfig: only YAML and Markdown use spaces, 4 of them', () => {
	const text = read('.editorconfig');
	const spaced = [...text.matchAll(/^\[([^\]]+)\][^[]*?^indent_style = space$/gms)].map((m) => m[1]);
	assert.deepEqual(spaced, ['*.{yml,yaml,md}']);
	assert.match(text, /\[\*\.\{yml,yaml,md\}\][^[]*indent_size = 4/s);
});

test('.editorconfig: the parser sees indent_style = space only in the yaml and md section', () => {
	const spaced = parseEditorconfig(read('.editorconfig')).filter((e) => e.key === 'indent_style' && e.value === 'space');
	assert.deepEqual(spaced.map((e) => e.section), ['*.{yml,yaml,md}']);
});

test('typescript/.editorconfig uses tabs', () => {
	const text = read('typescript/.editorconfig');
	assert.match(text, /^indent_style = tab$/m);
	assert.match(text, /^tab_width = 4$/m);
	assert.doesNotMatch(text, /^indent_size = 2$/m);
});

test('clang-format uses tabs always, width 4', () => {
	const text = read('c/.clang-format');
	assert.match(text, /^UseTab: Always$/m);
	assert.match(text, /^TabWidth: 4$/m);
	assert.match(text, /^IndentWidth: 4$/m);
});

test('shfmt runs with tab indent (-i 0) in lint.yml', () => {
	assert.match(read('.github/workflows/lint.yml'), /shfmt -i 0 -d/);
});

test('the typescript indent rules no longer enforce 2 spaces', () => {
	const text = read('typescript/src/index.ts');
	assert.doesNotMatch(text, /indent: 2,/);
	assert.doesNotMatch(text, /'@stylistic\/indent': \['error', 2/);
	assert.doesNotMatch(text, /'vue\/html-indent': \['error', 2\]/);
});
