#!/usr/bin/env node
// Lists every rule the source files of the standard carry.
//   node scripts/extract-rules.mjs --sources rules/sources.json --root NAME=<folder> ... --out rules/source-rules.json
// sources.json names the files by kind. A root is written ${NAME} and given with --root, so no local
// path reaches the output: a rule's source is "<source id>/<path inside it>:<line>".
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { extractRules } from './lib/extractors.mjs';

function parseArguments(argv) {
  const roots = {};
  const options = {};

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index] ?? '';
    const value = argv[index + 1] ?? '';

    if (argument === '--root') {
      const [name, ...rest] = value.split('=');
      roots[name ?? ''] = rest.join('=');
      index += 1;
    }
    else if (argument === '--sources' || argument === '--out') {
      options[argument.slice(2)] = value;
      index += 1;
    }
  }

  return { roots, ...options };
}

function main(argv) {
  const { roots, sources, out } = parseArguments(argv);

  if (sources === undefined || out === undefined) {
    console.error('Usage: node scripts/extract-rules.mjs --sources <file> --root NAME=<folder> --out <file>');
    return 2;
  }

  try {
    const config = JSON.parse(fs.readFileSync(sources, 'utf8'));
    const rules = extractRules(config, roots);
    fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
    fs.writeFileSync(out, `${JSON.stringify({ count: rules.length, rules }, null, '\t')}\n`);
    console.log(`extracted: ${rules.length} rules`);

    return 0;
  }
  catch (error) {
    console.error(error instanceof Error ? error.message : String(error));

    return 2;
  }
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
