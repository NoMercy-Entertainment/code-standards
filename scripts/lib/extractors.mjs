// Turns the source files of a standard into one list of rules.
// A rule is { id, language, kind, title, state?, sources: [{ file, line }] }.
// The same id found in two files is one rule with two sources.
import fs from 'node:fs';
import path from 'node:path';

import { parseEditorconfig, sectionLanguage, whitespaceKeys } from './editorconfig.mjs';

const msbuildProperties = new Set([
  'TargetFramework',
  'LangVersion',
  'Nullable',
  'ImplicitUsings',
  'TreatWarningsAsErrors',
  'EnforceCodeStyleInBuild',
  'GenerateDocumentationFile',
  'NoWarn',
  'ManagePackageVersionsCentrally',
  'CentralPackageTransitivePinningEnabled',
]);

const noRuleKeys = new Set(['no-restricted-syntax', 'vue/no-restricted-syntax']);

function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

function slug(text, wordCount) {
  const words = text.replace(/\$\{[^}]*\}/g, '').trim().split(/\s+/).slice(0, wordCount);

  return words.join(' ').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

class RuleBook {
  rules = new Map();

  add(rule, file, line) {
    const found = this.rules.get(rule.id);

    if (found === undefined) {
      this.rules.set(rule.id, { ...rule, sources: [{ file, line }] });
    }
    else if (!found.sources.some((source) => source.file === file)) {
      found.sources.push({ file, line });
    }
  }

  list() {
    return [...this.rules.values()].sort((left, right) => left.id.localeCompare(right.id));
  }
}

function editorconfigRule(entry) {
  const { section, key } = entry;
  const scoped = section.includes('/') ? `@${section}` : '';
  const naming = /^dotnet_naming_rule\.([^.]+)\./.exec(key);
  const diagnostic = /^dotnet_diagnostic\.([^.]+)\.severity$/.exec(key);

  if (key === 'root' || /^dotnet_naming_(style|symbols)\./.test(key)) {
    return undefined;
  }

  if (whitespaceKeys.has(key)) {
    const language = sectionLanguage(section);
    return { id: `ws.${language}.${key}`, language, kind: 'whitespace', title: `${key} for ${language} files` };
  }

  if (naming !== null) {
    return { id: `cs.naming.${naming[1]}`, language: 'csharp', kind: 'naming', title: `Naming rule ${naming[1]}` };
  }

  if (diagnostic !== null) {
    const id = diagnostic[1];
    return { id: `diag.${id}${scoped}`, language: 'csharp', kind: 'diagnostic', title: `Severity of ${id}${scoped === '' ? '' : ` in ${section}`}` };
  }

  if (key.startsWith('resharper_')) {
    return { id: 'cs.resharper-highlights', language: 'csharp', kind: 'ide-highlight', title: 'ReSharper' };
  }

  if (/^(csharp_|dotnet_|file_header_template)/.test(key)) {
    return { id: `cs.${key}`, language: 'csharp', kind: 'style', title: `C# style option ${key}` };
  }

  return { id: `misc.${key}`, language: sectionLanguage(section), kind: 'style', title: `Editor option ${key}` };
}

function extractEditorconfig(text, file, book, resharperKeys) {
  for (const entry of parseEditorconfig(text)) {
    const rule = editorconfigRule(entry);

    if (rule !== undefined) {
      book.add(rule, file, entry.line);

      if (rule.id === 'cs.resharper-highlights') {
        resharperKeys.add(entry.key);
      }
    }
  }
}

function extractProps(text, file, book) {
  text.split('\n').forEach((line, index) => {
    const tag = /^\s*<([A-Za-z]+)>/.exec(line);

    if (tag !== null && msbuildProperties.has(tag[1] ?? '')) {
      book.add({ id: `props.${tag[1]}`, language: 'csharp', kind: 'msbuild', title: `MSBuild property ${tag[1]}` }, file, index + 1);
    }

    if (/OutputItemType="Analyzer"/.test(line)) {
      book.add({ id: 'props.analyzer-companion', language: 'csharp', kind: 'msbuild', title: 'Analyzer project shipped as a companion to every project' }, file, index + 1);
    }
  });
}

function extractDetekt(text, file, book) {
  const lines = text.split('\n');
  let ruleset = '';

  lines.forEach((line, index) => {
    const top = /^([a-z][a-z-]*):\s*$/.exec(line);
    const child = /^ {2}([A-Za-z]+):/.exec(line);

    if (top !== null) {
      ruleset = top[1] ?? '';
    }
    else if (child !== null && ruleset !== '') {
      const name = child[1] ?? '';
      const isRule = /^[A-Z]/.test(name);
      const isSetting = (ruleset === 'build' || ruleset === 'config') && !isRule;

      if (isRule || isSetting) {
        const following = lines.slice(index + 1).find((next) => /^ {4}active:/.test(next) || /^ {2}\S/.test(next) || /^\S/.test(next));
        const state = following !== undefined && /^ {4}active:\s*false/.test(following) ? 'off' : 'on';
        book.add({ id: `kt.detekt.${ruleset}.${name}`, language: 'kotlin', kind: 'detekt', title: `detekt ${ruleset}.${name}`, state }, file, index + 1);
      }
    }
  });
}

function extractBar(text, file, book, section) {
  const lines = text.split('\n');
  const start = lines.findIndex((line) => /^#{1,6}\s/.test(line) && line.includes(section));

  if (start === -1) {
    throw new Error(`no section "${section}" in ${file}`);
  }

  const level = (/^(#+)/.exec(lines[start] ?? '')?.[1] ?? '#').length;

  for (let index = start + 1; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    const heading = /^(#+)\s/.exec(line);

    if (heading !== null && (heading[1] ?? '').length <= level) {
      break;
    }

    const bullet = /^- (\*\*(.+?)\*\*|.+)/.exec(line);

    if (bullet !== null) {
      const title = (bullet[2] ?? (bullet[1] ?? '').replace(/\*\*/g, '').slice(0, 70)).replace(/[.:]$/, '');
      book.add({ id: `bar.${slug(title, 8)}`, language: 'all', kind: 'bar', title }, file, index + 1);
    }
  }
}

function eslintRuleFor(key) {
  const custom = /^(?:app|strict)\/(.+)$/.exec(key);

  return custom === null
    ? { id: `ts.eslint.${key}`, language: 'typescript', kind: 'eslint', title: `ESLint ${key}` }
    : { id: `ts.custom.${custom[1]}`, language: 'typescript', kind: 'custom-rule', title: `Custom rule ${custom[1]}` };
}

function extractEslint(text, file, book) {
  for (const match of text.matchAll(/'([^'\s]+)':\s*\[?\s*'(?:error|warn)'/g)) {
    const key = match[1] ?? '';

    if (!noRuleKeys.has(key)) {
      book.add(eslintRuleFor(key), file, lineOf(text, match.index));
    }
  }

  const syntax = /selector:[\s\S]{0,400}?message:\s*(['`])((?:\\.|(?!\1)[^\\])*)\1/g;

  for (const match of text.matchAll(syntax)) {
    const message = match[2] ?? '';
    book.add({ id: `ts.syntax.${slug(message, 5)}`, language: 'typescript', kind: 'restricted-syntax', title: message.replace(/\$\{[^}]*\}/g, '<helper>') }, file, lineOf(text, match.index));
  }

  const preset = /configs\.customize\(/.exec(text);

  if (preset !== null) {
    book.add({ id: 'ts.stylistic-preset', language: 'typescript', kind: 'eslint', title: 'Stylistic preset: 2 spaces, single quotes, semicolons, trailing commas' }, file, lineOf(text, preset.index));
  }
}

function extractStrictPlugin(text, file, book) {
  for (const match of text.matchAll(/^\s*'([\w-]+)':\s*documented\(/gm)) {
    book.add({ id: `ts.custom.${match[1]}`, language: 'typescript', kind: 'custom-rule', title: `Custom rule ${match[1]}` }, file, lineOf(text, match.index));
  }
}

// A config that registers its own rules: 'rule-name': importedRule,
function extractPluginMap(text, file, book) {
  for (const match of text.matchAll(/^\s*'([\w-]+)':\s*[a-z]\w*,\s*$/gm)) {
    book.add({ id: `ts.custom.${match[1]}`, language: 'typescript', kind: 'custom-rule', title: `Custom rule ${match[1]}` }, file, lineOf(text, match.index));
  }
}

function extractTsconfig(text, file, book) {
  text.split('\n').forEach((line, index) => {
    const option = /^\s*"(\w+)":\s*true/.exec(line);

    if (option !== null) {
      book.add({ id: `ts.tsconfig.${option[1]}`, language: 'typescript', kind: 'tsconfig', title: `tsconfig ${option[1]}` }, file, index + 1);
    }
  });
}

function extractFirstLine(text, file, book, needle, rule) {
  const index = text.indexOf(needle);

  if (index === -1) {
    throw new Error(`${file} has no ${needle}`);
  }

  book.add(rule, file, lineOf(text, index));
}

function extractAnalyzers(folder, label, book) {
  for (const name of fs.readdirSync(folder).filter((entry) => entry.endsWith('.cs')).sort()) {
    const text = fs.readFileSync(path.join(folder, name), 'utf8');

    for (const match of text.matchAll(/^(?!.*SuppressMessage).*?"([A-Z]{2,5}\d{3,4})"/gm)) {
      book.add({ id: `diag.${match[1]}`, language: 'csharp', kind: 'diagnostic', title: `Analyzer diagnostic ${match[1]}` }, `${label}/${name}`, lineOf(text, match.index));
    }
  }
}

function resolveRoot(root, roots) {
  return root.replace(/\$\{(\w+)\}/g, (_whole, name) => {
    const value = roots[name];

    if (value === undefined) {
      throw new Error(`no --root for ${name}`);
    }

    return value;
  });
}

const oxlintRule = { id: 'ts.oxlint.correctness', language: 'typescript', kind: 'oxlint', title: 'oxlint correctness category is an error' };
const jscpdRule = { id: 'ts.jscpd.duplicates', language: 'typescript', kind: 'jscpd', title: 'Duplicate code stays under the jscpd threshold' };
const cspellRule = { id: 'ts.cspell.american-english', language: 'typescript', kind: 'cspell', title: 'American English spelling' };

export function extractRules(config, roots) {
  const book = new RuleBook();
  const resharperKeys = new Set();

  for (const source of config.sources) {
    const root = resolveRoot(source.root, roots);

    for (const entry of source.files) {
      const file = `${source.id}/${entry.path}`;
      const full = path.join(root, entry.path);

      if (entry.kind === 'analyzers') {
        extractAnalyzers(full, file, book);
        continue;
      }

      const text = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
      const handlers = {
        'editorconfig': () => extractEditorconfig(text, file, book, resharperKeys),
        'props': () => extractProps(text, file, book),
        'detekt': () => extractDetekt(text, file, book),
        'bar': () => extractBar(text, file, book, entry.section),
        'eslint': () => extractEslint(text, file, book),
        'strict-plugin': () => extractStrictPlugin(text, file, book),
        'eslint-plugin-map': () => extractPluginMap(text, file, book),
        'tsconfig': () => extractTsconfig(text, file, book),
        'oxlint': () => extractFirstLine(text, file, book, '"correctness"', oxlintRule),
        'jscpd': () => extractFirstLine(text, file, book, '"minTokens"', jscpdRule),
        'cspell': () => extractFirstLine(text, file, book, '"language"', cspellRule),
      };
      const handler = handlers[entry.kind];

      if (handler === undefined) {
        throw new Error(`unknown kind ${entry.kind} for ${file}`);
      }

      handler();
    }
  }

  return book.list().map((rule) => (rule.id === 'cs.resharper-highlights'
    ? { ...rule, title: `ReSharper IDE highlight severities (${resharperKeys.size} keys)` }
    : rule));
}
