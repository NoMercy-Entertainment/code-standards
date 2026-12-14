// Tests for scripts/check.mjs: a repo passes only when it carries the standard files unchanged.
// Run: node --test test/check.test.mjs
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checkScript = path.join(root, 'scripts', 'check.mjs');

const standardFile = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');

function makeRepo(files) {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'code-standards-'));
	for (const [relative, content] of Object.entries(files)) {
		const target = path.join(dir, relative);
		fs.mkdirSync(path.dirname(target), { recursive: true });
		fs.writeFileSync(target, content);
	}
	return dir;
}

function runCheck(repo) {
	const result = spawnSync(process.execPath, [checkScript, repo], { encoding: 'utf8' });
	return { code: result.status, out: `${result.stdout}${result.stderr}` };
}

const csharpFiles = () => ({
	'.editorconfig': standardFile('.editorconfig'),
	'.globalconfig': standardFile('csharp/.globalconfig'),
	'Directory.Build.props': standardFile('csharp/Directory.Build.props'),
	'src/Program.cs': 'namespace Demo;\n',
});

test('a repo with no code and the standard editorconfig passes', () => {
	const repo = makeRepo({ '.editorconfig': standardFile('.editorconfig') });
	const { code, out } = runCheck(repo);
	assert.equal(code, 0, out);
});

test('a missing editorconfig is named', () => {
	const repo = makeRepo({ 'README.md': 'demo\n' });
	const { code, out } = runCheck(repo);
	assert.equal(code, 1);
	assert.match(out, /\.editorconfig: missing/);
});

test('a changed editorconfig is named', () => {
	const repo = makeRepo({ '.editorconfig': `${standardFile('.editorconfig')}\n[*.txt]\nindent_size = 8\n` });
	const { code, out } = runCheck(repo);
	assert.equal(code, 1);
	assert.match(out, /\.editorconfig: differs from the standard/);
});

test('a CRLF checkout of the standard still passes', () => {
	const crlf = standardFile('.editorconfig').replace(/\n/g, '\r\n');
	const repo = makeRepo({ '.editorconfig': crlf });
	assert.equal(runCheck(repo).code, 0);
});

test('a C# repo with every standard file passes', () => {
	const { code, out } = runCheck(makeRepo(csharpFiles()));
	assert.equal(code, 0, out);
});

test('a C# repo without .globalconfig is named', () => {
	const files = csharpFiles();
	delete files['.globalconfig'];
	const { code, out } = runCheck(makeRepo(files));
	assert.equal(code, 1);
	assert.match(out, /\.globalconfig: missing/);
});

test('a C# repo that turns warnings-as-errors off is named', () => {
	const files = csharpFiles();
	files['Directory.Build.props'] = files['Directory.Build.props'].replace('<TreatWarningsAsErrors>true<', '<TreatWarningsAsErrors>false<');
	const { code, out } = runCheck(makeRepo(files));
	assert.equal(code, 1);
	assert.match(out, /Directory\.Build\.props: TreatWarningsAsErrors is false, the standard says true/);
});

test('a C# repo that lacks a required property is named', () => {
	const files = csharpFiles();
	files['Directory.Build.props'] = '<Project>\n  <PropertyGroup>\n    <Nullable>enable</Nullable>\n  </PropertyGroup>\n</Project>\n';
	const { code, out } = runCheck(makeRepo(files));
	assert.equal(code, 1);
	assert.match(out, /Directory\.Build\.props: EnforceCodeStyleInBuild is missing/);
});

test('a C# repo may carry repo facts beside the required properties', () => {
	const files = csharpFiles();
	files['Directory.Build.props'] = files['Directory.Build.props'].replace('<Nullable>', '<Version>1.2.3</Version>\n    <Nullable>');
	const { code, out } = runCheck(makeRepo(files));
	assert.equal(code, 0, out);
});

test('a PHP repo with the standard pint.json passes', () => {
	const files = { '.editorconfig': standardFile('.editorconfig'), 'pint.json': standardFile('php/pint.json'), 'app/User.php': '<?php\n' };
	const { code, out } = runCheck(makeRepo(files));
	assert.equal(code, 0, out);
});

test('a PHP repo without pint.json is named, and one with a changed pint.json too', () => {
	const base = { '.editorconfig': standardFile('.editorconfig'), 'app/User.php': '<?php\n' };
	const missing = runCheck(makeRepo(base));
	assert.equal(missing.code, 1);
	assert.match(missing.out, /pint\.json: missing/);
	const changed = runCheck(makeRepo({ ...base, 'pint.json': '{ "preset": "psr12" }\n' }));
	assert.equal(changed.code, 1);
	assert.match(changed.out, /pint\.json: differs from the standard/);
});

test('a Kotlin repo needs the detekt file at config/detekt/detekt.yml', () => {
	const repo = makeRepo({ '.editorconfig': standardFile('.editorconfig'), 'src/Main.kt': 'fun main() {}\n' });
	const { code, out } = runCheck(repo);
	assert.equal(code, 1);
	assert.match(out, /config\/detekt\/detekt\.yml: missing/);
});

test('a shell repo needs .shellcheckrc and a C repo needs the clang files', () => {
	const repo = makeRepo({ '.editorconfig': standardFile('.editorconfig'), 'run.sh': '#!/bin/bash\n', 'main.c': 'int main(void) { return 0; }\n' });
	const { out } = runCheck(repo);
	assert.match(out, /\.shellcheckrc: missing/);
	assert.match(out, /\.clang-format: missing/);
	assert.match(out, /\.clang-tidy: missing/);
});

test('a TypeScript repo must depend on strict-typescript', () => {
	const repo = makeRepo({
		'.editorconfig': standardFile('.editorconfig'),
		'package.json': '{"name":"demo","devDependencies":{}}\n',
		'src/index.ts': 'export const a = 1;\n',
	});
	const { code, out } = runCheck(repo);
	assert.equal(code, 1);
	assert.match(out, /package\.json: @nomercy-entertainment\/strict-typescript is not a dependency/);
});

test('a TypeScript repo with the dependency passes', () => {
	const repo = makeRepo({
		'.editorconfig': standardFile('.editorconfig'),
		'package.json': '{"name":"demo","devDependencies":{"@nomercy-entertainment/strict-typescript":"^0.1.1"}}\n',
		'src/index.ts': 'export const a = 1;\n',
	});
	const { code, out } = runCheck(repo);
	assert.equal(code, 0, out);
});

test('a declared override with a reason passes', () => {
	const repo = makeRepo({
		'.editorconfig': 'root = true\n',
		'.code-standards.json': JSON.stringify({ overrides: { '.editorconfig': 'the repo keeps tabs for generated Makefiles' } }),
	});
	const { code, out } = runCheck(repo);
	assert.equal(code, 0, out);
});

test('an override without a reason is named', () => {
	const repo = makeRepo({
		'.editorconfig': 'root = true\n',
		'.code-standards.json': JSON.stringify({ overrides: { '.editorconfig': '' } }),
	});
	const { code, out } = runCheck(repo);
	assert.equal(code, 1);
	assert.match(out, /\.editorconfig: override has no reason/);
});

test('an override for a file the standard does not carry is named', () => {
	const repo = makeRepo({
		'.editorconfig': standardFile('.editorconfig'),
		'.code-standards.json': JSON.stringify({ overrides: { 'nothing.txt': 'why' } }),
	});
	const { code, out } = runCheck(repo);
	assert.equal(code, 1);
	assert.match(out, /nothing\.txt: override names a file the standard does not carry/);
});

test('every drift is listed, not only the first', () => {
	const files = csharpFiles();
	delete files['.globalconfig'];
	files['.editorconfig'] = 'root = true\n';
	const { out } = runCheck(makeRepo(files));
	assert.match(out, /\.editorconfig: differs/);
	assert.match(out, /\.globalconfig: missing/);
});

test('a path that is not a folder is a usage error', () => {
	const { code, out } = runCheck(path.join(os.tmpdir(), 'code-standards-no-such-folder'));
	assert.equal(code, 2);
	assert.match(out, /not a folder/);
});

test('node_modules is not scanned for languages', () => {
	const repo = makeRepo({
		'.editorconfig': standardFile('.editorconfig'),
		'node_modules/dep/x.cs': 'class X {}\n',
	});
	const { code, out } = runCheck(repo);
	assert.equal(code, 0, out);
});
