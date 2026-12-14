// Reads .editorconfig and .globalconfig text, and names the language a section glob belongs to.

export const whitespaceKeys = new Set([
  'charset',
  'end_of_line',
  'indent_size',
  'indent_style',
  'insert_final_newline',
  'max_line_length',
  'tab_width',
  'trim_trailing_whitespace',
]);

export function parseEditorconfig(text) {
  const entries = [];
  let section = '*';

  text.split(/\r?\n/).forEach((raw, index) => {
    const line = raw.trim();

    if (line === '' || line.startsWith('#') || line.startsWith(';')) {
      return;
    }

    const header = /^\[(.+)\]$/.exec(line);

    if (header !== null) {
      section = header[1] ?? '*';
      return;
    }

    const pair = /^([^=]+?)\s*=\s*(.*)$/.exec(line);

    if (pair !== null) {
      entries.push({ section, key: pair[1] ?? '', value: pair[2] ?? '', line: index + 1 });
    }
  });

  return entries;
}

function extensionsOf(glob) {
  const braces = /\.\{([^}]*)\}$/.exec(glob);

  if (braces !== null) {
    return (braces[1] ?? '').split(',').map((extension) => extension.trim());
  }

  const single = /\.([A-Za-z0-9+]+)$/.exec(glob);

  return single === null ? [] : [single[1] ?? ''];
}

export function sectionLanguage(glob) {
  if (glob === '*') {
    return 'all';
  }

  const extensions = extensionsOf(glob);
  const has = (...names) => names.some((name) => extensions.includes(name));

  if (has('cs')) {
    return 'csharp';
  }

  if (has('ts', 'js', 'mjs', 'tsx')) {
    return 'typescript';
  }

  if (has('kt', 'kts')) {
    return 'kotlin';
  }

  if (has('sh', 'bash')) {
    return 'shell';
  }

  if (has('md')) {
    return 'markdown';
  }

  return has('c', 'cc', 'cpp', 'h', 'hpp') ? 'c' : 'other';
}
