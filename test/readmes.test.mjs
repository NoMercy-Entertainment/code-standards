import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const order = ['Set up', 'What it sets', 'Rules', 'Check', 'Work on it'];

const { languageExtensions } = JSON.parse(fs.readFileSync(path.join(root, 'standards.json'), 'utf8'));
const pages = [...Object.keys(languageExtensions), 'csharp/strict'].map((folder) => `${folder}/README.md`);

function read(file) {
	return fs.readFileSync(path.join(root, file), 'utf8');
}

function headings(text) {
	const withoutCode = text.replace(/^```[\s\S]*?^```/gm, '');

	return [...withoutCode.matchAll(/^#+ (.+)$/gm)].map((match) => match[1].trim());
}

function anchor(heading) {
	return heading.toLowerCase().replace(/[^\w\- ]/g, '').replaceAll(' ', '-');
}

test('every language has a README with the same sections in the same order', () => {
	for (const page of pages) {
		const found = headings(read(page)).filter((heading) => order.includes(heading));

		assert.deepEqual(found, order, page);
	}
});

test('the root README links to every language', () => {
	const text = read('README.md');

	for (const language of Object.keys(languageExtensions)) {
		assert.ok(text.includes(`(${language}/README.md)`), `README.md does not link to ${language}/README.md`);
	}
});

test('every link in a README leads to a file and a heading that exist', () => {
	let checked = 0;

	for (const page of ['README.md', ...pages]) {
		for (const [, target] of read(page).matchAll(/\]\(([^)\s]+)\)/g)) {
			if (/^https?:/.test(target)) {
				continue;
			}

			const [file, fragment] = target.split('#');
			const linked = file === '' ? page : path.join(path.dirname(page), file);

			assert.ok(fs.existsSync(path.join(root, linked)), `${page} -> ${target}`);

			if (fragment !== undefined) {
				assert.ok(headings(read(linked)).map(anchor).includes(fragment), `${page} -> ${target}`);
			}

			checked += 1;
		}
	}

	assert.ok(checked > 20, `only ${checked} links checked`);
});
