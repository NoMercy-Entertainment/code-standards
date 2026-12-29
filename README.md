# code-standards

One code standard for every NoMercy repo.
It holds the config files for C#, Kotlin, TypeScript, C and shell, a reusable CI lint workflow, and a script that tells a repo when it drifts.

## Layout

| Path | Holds |
|---|---|
| [`typescript/`](typescript/README.md) | the `@nomercy-entertainment/strict-typescript` package, with its own docs, tests and release |
| `csharp/` | `.globalconfig`, `Directory.Build.props` |
| `kotlin/` | `detekt.yml` |
| `c/` | `.clang-format`, `.clang-tidy` |
| `shell/` | `.shellcheckrc` |
| `php/` | `pint.json` (Laravel Pint, laravel preset) |
| `.editorconfig` | the shared editor rules, at the root |
| `RULES.md` | every rule and how it is enforced |
| `.github/workflows/lint.yml` | the reusable lint workflow |

## Indent

One tab, shown 4 columns wide, in every format that allows tabs (decided 2026-12-14). YAML and Markdown use 4 spaces, because YAML forbids tabs and Markdown renders them as code blocks.

## What a repo gets

| Language | Standard files | Enforced by |
|---|---|---|
| All | `.editorconfig` | every IDE, `dotnet format`, ktlint, shfmt |
| C# | `csharp/.globalconfig`, `csharp/Directory.Build.props` | `dotnet build` (EnforceCodeStyleInBuild), `dotnet format --verify-no-changes`, CSharpier when the repo opts in |
| Kotlin | `kotlin/detekt.yml`, ktlint keys in `.editorconfig` | detekt, ktlint |
| TypeScript | `typescript/` is the published package `@nomercy-entertainment/strict-typescript` | ESLint, oxlint, jscpd, cspell, tsc |
| C and C++ | `c/.clang-format`, `c/.clang-tidy` | clang-format, clang-tidy |
| Shell | `shell/.shellcheckrc`, shfmt keys in `.editorconfig` | shellcheck, shfmt |
| PHP | `php/pint.json` | Laravel Pint (`pint --test --config pint.json`) |

TypeScript is not copied. The package lives in `typescript/`, and a TypeScript repo depends on it.
Its docs: [install and quick start](typescript/README.md), [options](typescript/docs/options.md), [CLI](typescript/docs/cli.md), [git hooks](typescript/docs/hooks.md), [tool configs](typescript/docs/tools.md), [tsconfig presets](typescript/docs/tsconfig.md), [one page per rule](typescript/docs/rules) and the [changelog](typescript/CHANGELOG.md).

`RULES.md` lists every rule: its id, the tool and exact setting that enforces it, and the file and line it came from.
A rule no tool can enforce is a row too, marked "not enforceable by a tool" with the reason.

## Where each file goes

| In this repo | In your repo | How it is checked |
|---|---|---|
| `.editorconfig` | `.editorconfig` | identical |
| `csharp/.globalconfig` | `.globalconfig` | identical |
| `csharp/Directory.Build.props` | `Directory.Build.props` | each property in it is present with the same value; your repo keeps its own facts (version, authors) |
| `kotlin/detekt.yml` | `config/detekt/detekt.yml` | identical |
| `c/.clang-format`, `c/.clang-tidy` | repo root | identical |
| `shell/.shellcheckrc` | repo root | identical |
| `typescript/package.json` | none | `package.json` lists `@nomercy-entertainment/strict-typescript` |

Remove every `csharp_*` and `dotnet_*` key from your own `.editorconfig`. An `.editorconfig` key beats a global config, so a leftover copy would hide a drift.

## Check a repo

```sh
node scripts/check.mjs <path to the repo>
```

Exit 0 means the repo carries the standard files. Exit 1 prints one `drift:` line per problem. Exit 2 is a usage error.
It detects the languages from file extensions. Folders such as `node_modules`, `bin`, `obj` and `build` are skipped.

A repo that must differ declares it in `.code-standards.json`, with a reason for each file:

```json
{
  "languages": ["csharp", "shell"],
  "overrides": { ".editorconfig": "generated Makefiles need tabs" }
}
```

An override without a reason, or for a file the standard does not carry, is a drift.

## Lint in CI

```yaml
jobs:
  lint:
    uses: NoMercy-Entertainment/code-standards/.github/workflows/lint.yml@master
    with:
      csharp: true
      typescript: true
```

Inputs: `check-standards` (default true), `csharp`, `kotlin`, `typescript`, `c`, `shell`, `dotnet-solution`, `dotnet-version`, `csharpier`, `detekt-command`, `node-version`, `package-manager` (npm, yarn or pnpm), `standards-ref`.
Every job ends by failing when the run left a file in the working tree.

## Lint on your machine

| Language | Command |
|---|---|
| Standard files | `node scripts/check.mjs .` |
| C# | `dotnet build --no-incremental`, then `dotnet format style --verify-no-changes --severity warn` and `dotnet format whitespace --verify-no-changes`; with CSharpier: `dotnet csharpier check .` |
| Kotlin | `ktlint "**/*.kt" "**/*.kts"`, then `./gradlew detekt` |
| TypeScript | `npm run lint` and `npm run typecheck` |
| C and C++ | `clang-format --dry-run --Werror <files>` and `clang-tidy <files>` |
| Shell | `shellcheck <files>` and `shfmt -i 0 -d <files>` |
| PHP | `pint --test --config pint.json` |

## Where each rule came from

The rule list is extracted by script from the files in `rules/sources.json`: the Code Quality Bar and the dashboard lint setup of NomNomzBot, the media server and Arcanum `.editorconfig` and `Directory.Build.props`, the media server analyzers, the KMP player detekt file, and `typescript/` in this repo.

```sh
node scripts/extract-rules.mjs --sources rules/sources.json --root NOMNOMZBOT=<checkout> --root MEDIA_SERVER=<checkout> \
  --root ARCANUM=<checkout> --root PLAYER_KMP=<checkout> --root CODE_STANDARDS=. --out rules/source-rules.json
node scripts/build-rules.mjs
```

`rules/enforcement.json` says how each rule is enforced when the default lookup does not fit, and `rules/extensions.json` holds the rules this repo adds for Kotlin layout, C and shell.
`node scripts/build-rules.mjs --check` fails when `RULES.md` is stale, when a rule has no enforcement and no reason, or when a named setting is missing from a standard file.

## Tests

```sh
npm test
```

## License

Apache-2.0. See [LICENSE](LICENSE).
