#!/usr/bin/env node
// Joins rules/source-rules.json (what the sources say) with rules/enforcement.json (how a tool enforces
// it) and rules/extensions.json (rules this repo adds), checks that every named setting exists in a
// standard file, and writes RULES.md.
//   node scripts/build-rules.mjs          writes RULES.md
//   node scripts/build-rules.mjs --check  fails when RULES.md is stale or any rule is unaccounted for
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseEditorconfig, sectionLanguage } from './lib/editorconfig.mjs';

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const toolByPrefix = [
  [/^ws\./, 'editorconfig'],
  [/^(cs|diag)\./, 'Roslyn (.globalconfig, dotnet format, dotnet build)'],
  [/^props\./, 'MSBuild (Directory.Build.props)'],
  [/^kt\.detekt\./, 'detekt'],
  [/^ts\./, '@nomercy-entertainment/strict-typescript'],
];

const whitespaceSections = { csharp: ['csharp', 'c'] };

function readJson(root, relative) {
  return JSON.parse(fs.readFileSync(path.join(root, relative), 'utf8'));
}

function readLines(root, file) {
  return fs.readFileSync(path.join(root, file), 'utf8').split(/\r?\n/);
}

function deriveSettings(rule) {
  const { id } = rule;
  const ws = /^ws\.([a-z]+)\.(.+)$/.exec(id);
  const tail = id.split('.').slice(-1)[0] ?? '';

  if (ws !== null) {
    const languages = whitespaceSections[ws[1] ?? ''] ?? [ws[1]];
    return languages.map((section) => ({ file: '.editorconfig', section, key: ws[2], fallback: 'all' }));
  }

  if (/^cs\.naming\./.test(id)) {
    return [{ file: 'csharp/.globalconfig', contains: `dotnet_naming_rule.${tail}.severity` }];
  }

  if (/^diag\.[A-Z0-9]+$/.test(id)) {
    return [{ file: 'csharp/.globalconfig', contains: `dotnet_diagnostic.${tail}.severity` }];
  }

  if (/^diag\.[A-Z0-9]+@/.test(id)) {
    return [{ file: '.editorconfig', contains: `[${id.split('@')[1]}]` }];
  }

  if (/^cs\./.test(id)) {
    return [{ file: 'csharp/.globalconfig', contains: `${id.slice(3)} =` }];
  }

  if (/^props\./.test(id)) {
    return [{ file: 'csharp/Directory.Build.props', contains: `<${tail}>` }];
  }

  if (/^kt\.detekt\./.test(id)) {
    return [{ file: 'kotlin/detekt.yml', contains: `  ${tail}:` }];
  }

  return /^ts\./.test(id) ? deriveTypescriptSettings(id) : [];
}

const typescriptSettings = {
  'ts.jscpd.duplicates': { file: 'typescript/jscpd.json', contains: '"minTokens"' },
  'ts.oxlint.correctness': { file: 'typescript/oxlintrc.json', contains: '"correctness"' },
  'ts.cspell.american-english': { file: 'typescript/cspell.json', contains: '"language": "en-US"' },
  'ts.stylistic-preset': { file: 'typescript/src/index.ts', contains: 'configs.customize(' },
};

function deriveTypescriptSettings(id) {
  const fixed = typescriptSettings[id];
  const name = id.split('.').slice(2).join('.');

  if (fixed !== undefined) {
    return [fixed];
  }

  if (id.startsWith('ts.custom.')) {
    return [{ file: 'typescript/src/plugin.ts', contains: `'${name}':` }];
  }

  if (id.startsWith('ts.eslint.')) {
    return [{ file: 'typescript/src/index.ts', contains: `'${name}'` }];
  }

  if (id.startsWith('ts.tsconfig.')) {
    return ['base', 'strictest'].map((preset) => ({ file: `typescript/tsconfig/${preset}.json`, contains: `"${name}"`, optional: true }));
  }

  return id.startsWith('ts.syntax.') ? [{ file: 'typescript/src/index.ts', contains: 'restrictedSyntax' }] : [];
}

function deriveEnforcement(rule) {
  if (rule.state === 'off') {
    return { notEnforceable: 'switched off on purpose in the source, with the reason given there' };
  }

  const tool = toolByPrefix.find(([pattern]) => pattern.test(rule.id))?.[1];
  const settings = deriveSettings(rule);

  return settings.length === 0 || tool === undefined ? undefined : { tool, settings };
}

// Returns the line that proves the setting, or an error text.
function resolveSetting(root, setting) {
  if (!fs.existsSync(path.join(root, setting.file))) {
    return { error: `${setting.file} does not exist` };
  }

  if (setting.contains !== undefined) {
    const line = readLines(root, setting.file).find((text) => text.includes(setting.contains));

    return line === undefined ? { error: `${setting.file} does not contain "${setting.contains}"` } : { line: line.trim() };
  }

  const entries = parseEditorconfig(fs.readFileSync(path.join(root, setting.file), 'utf8'));
  const sections = [setting.section, setting.fallback].filter((section) => section !== undefined);

  for (const section of sections) {
    const found = entries.find((entry) => sectionLanguage(entry.section) === section && entry.key === setting.key);

    if (found !== undefined) {
      return { line: `[${found.section}] ${found.key} = ${found.value}` };
    }
  }

  return { error: `${setting.file} has no ${setting.key} in the ${sections.join(' or ')} section` };
}

function describe(root, id, entry, errors) {
  if (entry === undefined) {
    errors.push(`${id}: no enforcement and no not-enforceable reason`);
    return { enforcer: 'unaccounted', setting: '-' };
  }

  const lines = [];

  const optionalErrors = [];
  let optionalFound = false;

  for (const setting of entry.settings ?? []) {
    const result = resolveSetting(root, setting);

    if (result.error === undefined) {
      lines.push(result.line);
      optionalFound = optionalFound || setting.optional === true;
    }
    else if (setting.optional === true) {
      optionalErrors.push(`${id}: ${result.error}`);
    }
    else {
      errors.push(`${id}: ${result.error}`);
    }
  }

  if (!optionalFound) {
    errors.push(...optionalErrors.slice(0, 1));
  }

  const partial = entry.partial === undefined ? '' : ` (partly: ${entry.partial})`;

  if (entry.notEnforceable !== undefined && lines.length === 0) {
    return { enforcer: `not enforceable by a tool: ${entry.notEnforceable}`, setting: '-', enforced: false };
  }

  return { enforcer: `${entry.tool}${partial}`, setting: lines.map((line) => `\`${line}\``).join('<br>'), enforced: true };
}

const cell = (text) => text.replace(/\|/g, '\\|');
const sourceCell = (sources) => sources.map((source) => `${source.file}:${source.line}`).join('; ');

function renderTable(rows) {
  const head = '| Id | Language | Enforced by | Setting | Source |\n|---|---|---|---|---|';
  const body = rows.map((row) => `| \`${row.id}\` | ${row.language} | ${cell(row.enforcer)} | ${row.setting} | ${row.source} |`);

  return `${head}\n${body.join('\n')}`;
}

export function buildRules(root = packageRoot, extra = {}) {
  const errors = [];
  const source = readJson(root, 'rules/source-rules.json');
  const rules = [...source.rules, ...(extra.extraRules ?? [])];
  const enforcement = { ...readJson(root, 'rules/enforcement.json'), ...(extra.extraEnforcement ?? {}) };
  const extensions = readJson(root, 'rules/extensions.json');
  const known = new Set(rules.map((rule) => rule.id));
  let enforced = 0;
  let notEnforceable = 0;

  for (const id of Object.keys(enforcement)) {
    if (!known.has(id)) {
      errors.push(`enforcement.json names ${id}, which is not a rule`);
    }
  }

  const count = (described) => {
    if (described.enforced === true) {
      enforced += 1;
    }
    else if (described.enforced === false) {
      notEnforceable += 1;
    }
  };

  const sourceRows = rules.map((rule) => {
    const entry = enforcement[rule.id] ?? deriveEnforcement(rule);
    const described = describe(root, rule.id, entry, errors);
    count(described);

    return { id: rule.id, language: entry?.language ?? rule.language, source: sourceCell(rule.sources), ...described };
  });

  const extensionRows = extensions.map((rule) => {
    const described = describe(root, rule.id, rule, errors);
    count(described);

    return { id: rule.id, language: rule.language, source: rule.origin, ...described };
  });

  const markdown = [
    '# Rules',
    '',
    'Every rule the sources carry is one row below, and so is every rule this repo adds.',
    'A row names the tool and the exact setting that enforces it, read from the standard file itself.',
    'A rule no tool can enforce says so, with the reason.',
    'This file is written by `node scripts/build-rules.mjs`. `node scripts/build-rules.mjs --check` fails when it is stale.',
    '',
    '## Rules from the sources',
    '',
    `${sourceRows.length} rules, extracted by \`scripts/extract-rules.mjs\` from the files listed in \`rules/sources.json\`.`,
    'A source is `<repo>/<file>:<line>`. A rule found in several files lists each one.',
    '',
    renderTable(sourceRows),
    '',
    '## Rules added by this repo',
    '',
    `${extensionRows.length} rules for the languages and gates the sources do not cover.`,
    'The source column says why each one exists.',
    '',
    renderTable(extensionRows),
    '',
  ].join('\n');

  return { errors, markdown, enforced, notEnforceable, fromSources: sourceRows.length, added: extensionRows.length };
}

function main(argv) {
  const { errors, markdown, enforced, notEnforceable, fromSources, added } = buildRules(packageRoot);
  const file = path.join(packageRoot, 'RULES.md');

  for (const error of errors) {
    console.error(`rules: ${error}`);
  }

  if (errors.length > 0) {
    return 1;
  }

  if (argv.includes('--check')) {
    const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : '';

    if (current !== markdown) {
      console.error('rules: RULES.md is stale. Run node scripts/build-rules.mjs');
      return 1;
    }

    console.log(`rules: ${fromSources} from the sources, ${added} added, RULES.md is current (${enforced} enforced, ${notEnforceable} not enforceable)`);
    return 0;
  }

  fs.writeFileSync(file, markdown);
  console.log(`rules: wrote RULES.md with ${fromSources} + ${added} rows (${enforced} enforced, ${notEnforceable} not enforceable)`);

  return 0;
}

if (process.argv[1] !== undefined && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2));
}
