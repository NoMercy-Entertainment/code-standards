# Changelog

## Unreleased

- New rule `strict/no-parsed-json-cast`: a cast on `JSON.parse(...)` or on a `.json()` call is refused. `strict()` turns it on, so a project that casts parsed JSON fails until it reads the value through a guard. Off in test files.

## 0.3.0

- New rule `strict/no-repeated-template-call`, on with `vue: true`: a Vue template may not run the same call twice in one render. A composable gives the value once. A project that passed before can fail on it.

## 0.2.1

- The rule source comments state each decision and its reason in plain words. Rule behavior is unchanged.

## 0.2.0

- The standard indent is one tab shown 4 columns wide. `strict()` sets `@stylistic/indent` and `vue/html-indent` to `tab`, and the editorconfig says `indent_style = tab`, `tab_width = 4`.
- The four fixing rules indent with a tab unless the file is already indented with spaces. Before, they wrote two spaces into a file with no indent.
- `init` writes JSON with tabs.
- The package moved into the code-standards repo (`typescript/`) with its history. The npm name and every export are unchanged.
- Docs links in the rule metadata point to the new home.

## 0.1.1

- Generated files are also exempt from the Vue template, restricted-syntax and hygiene rules.
- `arrow-ternary-body`, `body-shape`, `members-per-line` and `trailing-arrow-argument` now indent their fixes with the file's own indent: a tab in a tab-indented file, two spaces otherwise. Before, `--fix` wrote two spaces into tab-indented code.

## 0.1.0

First release.

- The `strict()` ESLint flat config with the typescript-eslint recommended rules, unused-import removal, the stylistic format rules, blank-line padding and the `merge` and `keysOf` checks.
- Twelve custom rules under the `strict` plugin name: `arrow-ternary-body`, `body-shape`, `generic-over-annotation`, `max-call-nesting`, `members-per-line`, `no-compat-vocab`, `no-history-comments`, `no-object-literal-cast`, `no-redundant-type-annotation`, `no-single-letter-ident`, `no-unknown-cast` and `trailing-arrow-argument`.
- Options for Vue, Vitest, Playwright, vue-i18n, Tailwind, generated files, import boundaries, compat words and oxlint.
- The array helpers `merge`, `keysOf`, `oneOf` and `lookup`.
- Five tsconfig presets: `base`, `dom`, `node`, `vue` and `strictest`.
- Shared configs for oxlint, cspell and jscpd, and an editorconfig.
- The `strict-typescript` command with `init`, `hooks install`, `hooks uninstall` and `check`.
- A `commit-msg` hook that refuses attribution trailers, and a `pre-push` hook that runs the lint and typecheck on the pushed commit.
- A docs page for each rule, and pages for the options, the CLI, the hooks, the tool configs and the tsconfig presets.
- A link on each rule to its docs page.
