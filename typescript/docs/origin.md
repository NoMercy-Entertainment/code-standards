# Where each part came from

The rule set comes from the NomNomzBot dashboard config. It had 20 config entries.
Two of them (Vue essential and typescript-eslint recommended) share one row below, so the table has 19 rows.
All 19 rows are in this package. The 8 rows that need a plugin or a project folder are [options](options.md).

| #   | Source block                                    | Where it went                                                        |
| --- | ----------------------------------------------- | -------------------------------------------------------------------- |
| 1   | `app/files-to-lint`                             | `strict/files-to-lint`, set by the `files` option.                   |
| 2   | `globalIgnores`                                 | `strict/ignores`, plus the `ignores` option.                         |
| 3   | Vue essential and typescript-eslint recommended | typescript-eslint `recommended`. With `vue: true`, also Vue `flat/essential` and the Vue parser with the TypeScript parser inside. |
| 4   | `app/unused-imports`                            | `strict/unused-imports`.                                             |
| 5   | `app/no-redundant-type-annotation`              | `strict/no-redundant-type-annotation`: two custom rules and `no-deprecated`. |
| 6   | `app/format`                                    | `strict/format`: stylistic preset, `no-nested-ternary`, `max-len` 100. |
| 7   | `app/format-vue-template`                       | `strict/format-vue-template`, only with `vue: true`.                 |
| 8   | `app/blank-lines`                               | `strict/blank-lines`: all padding lines.                             |
| 9   | `app/layout`                                    | `strict/layout`: ternary, indent and five custom rules.              |
| 10  | `app/merge-lists`                               | `strict/merge-lists`: three selectors. Messages name `arrayHelpers`. |
| 11  | `app/no-unknown-tests`                          | `strict/no-unknown-tests`, set by `testFiles`.                       |
| 12  | `pluginPlaywright` (e2e)                        | `strict/playwright`, set by the `playwright` option.                 |
| 13  | `pluginVitest` (tests)                          | `strict/vitest`, set by the `vitest` option.                         |
| 14  | `app/vue-i18n`                                  | `strict/i18n`, set by the `i18n` option.                             |
| 15  | `app/vue-i18n-locales`                          | `strict/i18n-locales`, set by the `i18n` option.                     |
| 16  | `app/tailwind-canonical`                        | `strict/tailwind-canonical`, set by the `tailwind` option.           |
| 17  | `app/shadcn-generated`                          | `strict/generated`, set by the `generated` option.                   |
| 18  | `app/api-client-only-in-api`                    | `strict/import-boundaries-*`, set by the `importBoundaries` option.  |
| 19  | `pluginOxlint`                                  | The `oxlint` option and the shipped `oxlintrc.json`.                 |

## The hygiene rules

Six rules come from the NoMercy player libraries, so they have no row above:
`strict/no-single-letter-ident`, `strict/no-history-comments`, `strict/no-object-literal-cast`, `strict/no-unknown-cast`, `strict/no-parsed-json-cast` and `strict/no-compat-vocab`.
The config block that holds them is `strict/hygiene`, and `strict/hygiene-tests` turns four of them off in test files.
