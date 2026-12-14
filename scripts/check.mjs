#!/usr/bin/env node
// Checks that a repo carries the NoMercy standard files unchanged.
//   node scripts/check.mjs <repo path> [--standards <folder>]
// Exit 0: the repo matches. Exit 1: each drift is printed on its own line. Exit 2: usage error.
// A repo may declare an override in .code-standards.json:
//   { "languages": ["csharp"], "overrides": { ".editorconfig": "the reason" } }
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { detectLanguages, loadManifest, packageRoot, readOverrides, readText } from './lib/standards.mjs';

const propertyPattern = /<([A-Za-z][A-Za-z0-9]*)>([^<]*)<\/\1>/g;

function readProperties(text) {
  const properties = new Map();

  for (const [, name, value] of text.matchAll(propertyPattern)) {
    properties.set(name, value.trim());
  }

  return properties;
}

function checkIdentical(standardText, targetFile, target) {
  if (!fs.existsSync(targetFile)) {
    return [`${target}: missing`];
  }

  return readText(targetFile) === standardText ? [] : [`${target}: differs from the standard`];
}

function checkMsbuildProperties(standardText, targetFile, target) {
  if (!fs.existsSync(targetFile)) {
    return [`${target}: missing`];
  }

  const wanted = readProperties(standardText);
  const actual = readProperties(readText(targetFile));
  const drifts = [];

  for (const [name, value] of wanted) {
    const found = actual.get(name);

    if (found === undefined) {
      drifts.push(`${target}: ${name} is missing`);
    }
    else if (name === 'NoWarn') {
      const missing = value.split(';').filter((code) => code !== '$(NoWarn)' && !found.split(';').includes(code));
      drifts.push(...missing.map((code) => `${target}: NoWarn lacks ${code}`));
    }
    else if (found !== value) {
      drifts.push(`${target}: ${name} is ${found}, the standard says ${value}`);
    }
  }

  return drifts;
}

function checkPackageDependency(standardText, targetFile, target) {
  if (!fs.existsSync(targetFile)) {
    return [`${target}: missing`];
  }

  const { package: required } = JSON.parse(standardText);
  const manifest = JSON.parse(readText(targetFile));
  const dependencies = { ...manifest.dependencies, ...manifest.devDependencies, ...manifest.peerDependencies };

  return required in dependencies ? [] : [`${target}: ${required} is not a dependency`];
}

const checkers = {
  'identical': checkIdentical,
  'msbuild-properties': checkMsbuildProperties,
  'package-dependency': checkPackageDependency,
};

export function checkRepo(repo, standardsDir = packageRoot) {
  const manifest = loadManifest(standardsDir);
  const declared = readOverrides(repo);
  const languages = declared.languages ?? detectLanguages(repo, manifest);
  const known = new Set(manifest.files.map((entry) => entry.target));
  const drifts = [];

  for (const [target, reason] of Object.entries(declared.overrides)) {
    if (!known.has(target)) {
      drifts.push(`${target}: override names a file the standard does not carry`);
    }
    else if (typeof reason !== 'string' || reason.trim() === '') {
      drifts.push(`${target}: override has no reason`);
    }
  }

  for (const entry of manifest.files) {
    const applies = entry.languages.includes('*') || entry.languages.some((language) => languages.includes(language));
    const overridden = typeof declared.overrides[entry.target] === 'string' && declared.overrides[entry.target].trim() !== '';

    if (applies && !overridden) {
      const standardText = readText(path.join(standardsDir, entry.source));
      drifts.push(...checkers[entry.mode](standardText, path.join(repo, entry.target), entry.target));
    }
  }

  return { languages, drifts };
}

function main(argv) {
  const standardsIndex = argv.indexOf('--standards');
  const standardsDir = standardsIndex === -1 ? packageRoot : path.resolve(argv[standardsIndex + 1] ?? '');
  const skipIndex = standardsIndex === -1 ? -1 : standardsIndex + 1;
  const repoArgument = argv.find((argument, index) => !argument.startsWith('--') && index !== skipIndex);

  if (repoArgument === undefined || !fs.existsSync(repoArgument) || !fs.statSync(repoArgument).isDirectory()) {
    console.error(`check: ${repoArgument ?? '(no path)'} is not a folder. Usage: node scripts/check.mjs <repo path>`);
    return 2;
  }

  const { languages, drifts } = checkRepo(path.resolve(repoArgument), standardsDir);
  console.log(`languages: ${languages.length === 0 ? 'none' : languages.join(', ')}`);

  for (const drift of drifts) {
    console.log(`drift: ${drift}`);
  }

  console.log(drifts.length === 0 ? 'standards: ok' : `standards: ${drifts.length} drift(s)`);

  return drifts.length === 0 ? 0 : 1;
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
