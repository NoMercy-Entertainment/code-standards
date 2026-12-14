// Loads the standard manifest and finds the languages a repo uses.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const maxFilesScanned = 50000;

export function loadManifest(standardsDir = packageRoot) {
  return JSON.parse(fs.readFileSync(path.join(standardsDir, 'standards.json'), 'utf8'));
}

export function readText(file) {
  return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
}

export function detectLanguages(repo, manifest) {
  const byExtension = new Map();
  for (const [language, extensions] of Object.entries(manifest.languageExtensions)) {
    for (const extension of extensions) {
      byExtension.set(extension, language);
    }
  }

  const ignored = new Set(manifest.ignoreDirs);
  const found = new Set();
  const pending = [repo];
  let scanned = 0;

  while (pending.length > 0 && scanned < maxFilesScanned) {
    const folder = pending.pop();

    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      scanned += 1;

      if (entry.isDirectory() && !ignored.has(entry.name)) {
        pending.push(path.join(folder, entry.name));
      }

      const language = entry.isFile() ? byExtension.get(path.extname(entry.name).toLowerCase()) : undefined;

      if (language !== undefined) {
        found.add(language);
      }
    }
  }

  return [...found].sort();
}

export function readOverrides(repo) {
  const file = path.join(repo, '.code-standards.json');

  if (!fs.existsSync(file)) {
    return { languages: undefined, overrides: {} };
  }

  const config = JSON.parse(fs.readFileSync(file, 'utf8'));

  return { languages: config.languages, overrides: config.overrides ?? {} };
}
