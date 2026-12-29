# @nomercy-entertainment/strict-typescript

The NoMercy strict TypeScript rules as one package: an ESLint config with fourteen rules of our own, tsconfig presets, tool configs, git hooks, and one command that sets it all up.

[All languages](https://github.com/NoMercy-Entertainment/code-standards)

## Set up

```sh
npm i -D @nomercy-entertainment/strict-typescript eslint typescript
npx strict-typescript init
```

Add `--vue` for a Vue project or `--node` for Node. A Vue project also needs `eslint-plugin-vue`, `vue-eslint-parser` and `vue-tsc`.

`init` writes the config files, adds the scripts `lint`, `lint:fix`, `typecheck` and `check`, and installs the git hooks.
It never overwrites a file. It prints `kept <file>` and the line to add yourself. [More about the command](docs/cli.md).

### By hand

`eslint.config.js`:

```js
import strict from '@nomercy-entertainment/strict-typescript';

export default strict();
```

`tsconfig.json`:

```json
{
  "extends": "@nomercy-entertainment/strict-typescript/tsconfig/dom.json",
  "include": ["src"]
}
```

Use `tsconfig/node.json` for Node, with `@types/node`. Use `tsconfig/vue.json` and `strict({ vue: true })` for Vue.

### With options

```js
export default strict({
  vue: true,
  i18n: { localeDir: ['src/i18n/locales/*.json'] },
  tailwind: { entryPoint: 'src/styles/main.css' },
  generated: ['src/components/ui/**'],
  oxlint: true,
});
```

Every option is optional. [All options](docs/options.md).

## What it sets

| Part | Holds |
|---|---|
| ESLint | The rules below, the typescript-eslint recommended rules, unused-import removal, blank lines, and the layout: tabs shown 4 wide, single quotes, semicolons, 100 columns. |
| [tsconfig presets](docs/tsconfig.md) | `base`, `dom`, `node`, `vue` and `strictest`. |
| [Tool configs](docs/tools.md) | oxlint, cspell (American English), jscpd (copied code) and an `.editorconfig`. |
| [Git hooks](docs/hooks.md) | `commit-msg` refuses attribution lines. `pre-push` runs the lint and the type check. |

[Where each part came from](docs/origin.md).

## Rules

`strict()` turns all of them on; `strict/no-repeated-template-call` needs `vue: true`. Each name links to a page with a wrong and a right example.

| Rule | What it catches | Fixable |
| ---- | --------------- | ------- |
| [`strict/arrow-ternary-body`](docs/rules/arrow-ternary-body.md) | A ternary arrow body that does not start on the next line. | Yes |
| [`strict/body-shape`](docs/rules/body-shape.md) | An `if` body that is not a bare exit, a returned value on the next line, or a block. | Yes |
| [`strict/generic-over-annotation`](docs/rules/generic-over-annotation.md) | An annotation that should be a generic on the call. Needs types. | Yes |
| [`strict/max-call-nesting`](docs/rules/max-call-nesting.md) | Calls nested more than 2 deep. | No |
| [`strict/members-per-line`](docs/rules/members-per-line.md) | An object with three or more entries that shares lines. | Yes |
| [`strict/no-compat-vocab`](docs/rules/no-compat-vocab.md) | Compat markers in comments and the compat words you list. | No |
| [`strict/no-history-comments`](docs/rules/no-history-comments.md) | Bug-number history, section marks, and TODO with no issue. | No |
| [`strict/no-object-literal-cast`](docs/rules/no-object-literal-cast.md) | `{ ... } as T`. | No |
| [`strict/no-parsed-json-cast`](docs/rules/no-parsed-json-cast.md) | `JSON.parse(...) as T` and `.json() as T`. | No |
| [`strict/no-redundant-type-annotation`](docs/rules/no-redundant-type-annotation.md) | An annotation that repeats the value's type. Needs types. | Yes |
| [`strict/no-repeated-template-call`](docs/rules/no-repeated-template-call.md) | The same call twice in one Vue template. | No |
| [`strict/no-single-letter-ident`](docs/rules/no-single-letter-ident.md) | One-letter names, except `x`, `y`, `z`, `i`, `j` and `k`. | No |
| [`strict/no-unknown-cast`](docs/rules/no-unknown-cast.md) | `as unknown as T` with no comment that says why. | No |
| [`strict/trailing-arrow-argument`](docs/rules/trailing-arrow-argument.md) | An arrow after another argument that starts its body on the arrow line. | Yes |

A rule that is wrong is fixed here. A project does not switch a rule off.

## Check

```sh
npm run check
```

It runs ESLint, the type check, and cspell, jscpd and oxlint when they are installed. It prints one `PASS` or `FAIL` line per tool and exits with 1 when any tool fails.

In CI: `typescript: true`. See [lint in CI](https://github.com/NoMercy-Entertainment/code-standards#lint-in-ci).

## Updates

While the version starts with 0, a minor release such as 0.4.0 can add a rule, so a project that passed before can fail.
The [changelog](CHANGELOG.md) lists every release.

## Work on it

In `typescript` of [code-standards](https://github.com/NoMercy-Entertainment/code-standards/tree/master/typescript):

```sh
npm ci
npm run build
npm run typecheck
npm test
npm run lint
```

The package lints itself with the built output, so build before you lint.

A new rule needs a spec, a planted defect in `fixtures/bad.ts`, a page in `docs/rules/` and a row in the table above.

## License

Apache-2.0
