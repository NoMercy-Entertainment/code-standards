# code-standards

One code standard for every NoMercy repo: the rules, the tools that check them, and one CI workflow.

New code passes with zero findings. When a rule is in the way, change the code. A rule that is wrong is fixed here, for everyone.

## Pick your language

| Language | You get | How | Checked by |
|---|---|---|---|
| [TypeScript and Vue](typescript/README.md) | `@nomercy-entertainment/strict-typescript` | install from npm | ESLint, tsc, oxlint, jscpd, cspell |
| [C#](csharp/README.md) | `NoMercy.Strict` and two config files | install from NuGet, copy the files | `dotnet build`, `dotnet format`, CSharpier |
| [Kotlin](kotlin/README.md) | `detekt.yml` | copy | detekt, ktlint |
| [PHP](php/README.md) | `pint.json` | copy | Laravel Pint |
| [C and C++](c/README.md) | `.clang-format`, `.clang-tidy` | copy | clang-format, clang-tidy |
| [Shell](shell/README.md) | `.shellcheckrc` | copy | shellcheck, shfmt |

Every page has the same order: set up, what it sets, rules, check, work on it.

## Set up any repo

1. Copy [`.editorconfig`](.editorconfig) to the root of your repo, unchanged. It holds the layout rules for every language.
2. Follow the page of each language you use.
3. Add the [CI workflow](#lint-in-ci).
4. Run the [drift check](#check-for-drift).

Do this before the first source file. Adding strict rules to a finished project is a lot more work.

**Indent** is one tab, shown 4 columns wide. YAML and Markdown use 4 spaces: YAML forbids tabs, and Markdown shows them as code blocks.

## Check for drift

```sh
node scripts/check.mjs <path to your repo>
```

It finds the languages in your repo and compares your copies with this standard. It does not run a linter.

| Exit code | Meaning |
|---|---|
| 0 | The repo carries the standard files. |
| 1 | It does not. One `drift:` line per problem. |
| 2 | The command was wrong. |

A repo that must differ says so in `.code-standards.json`, with a reason for each file. An override without a reason is a drift.

```json
{
  "languages": ["csharp", "shell"],
  "overrides": { ".editorconfig": "generated Makefiles need tabs" }
}
```

## Lint in CI

Turn on the languages you have:

```yaml
jobs:
  lint:
    uses: NoMercy-Entertainment/code-standards/.github/workflows/lint.yml@master
    with:
      csharp: true
      typescript: true
```

| Input | Default | What it does |
|---|---|---|
| `csharp`, `kotlin`, `typescript`, `c`, `shell`, `php` | `false` | Runs the checks of that language. |
| `check-standards` | `true` | Runs the drift check. |
| `standards-ref` | `master` | The branch, tag or commit of this repo the drift check comes from. |
| `dotnet-solution` | the one in the root | The solution or project to build. |
| `dotnet-version` | `10.0.x` | The .NET SDK. |
| `csharpier` | `false` | Also runs `dotnet csharpier check .` |
| `detekt-command` | `./gradlew detekt` | How your repo starts detekt. |
| `node-version` | `22` | Node, for the TypeScript job and the drift check. |
| `package-manager` | `npm` | `npm`, `yarn` or `pnpm`. |
| `php-version` | `8.4` | PHP, for the PHP job. |

Every language job also fails when it leaves a file behind in the working tree.

## Every rule in one list

[RULES.md](RULES.md) has one row per rule: its id, the tool and setting that enforces it, and where it came from.
A rule that no tool can enforce is in the list too, with the reason.

## Work on it

```sh
npm test
npm run rules:check
```

`rules:check` fails when `RULES.md` is out of date, when a rule has no enforcement and no reason, or when a named setting is gone from a standard file.

`RULES.md` is generated. Do not edit it by hand:

- `rules/sources.json` names the files the rules come from: the NomNomzBot code quality bar and dashboard lint setup, the media server, Arcanum, the KMP player and `typescript/` in this repo.
- `rules/enforcement.json` says how a rule is enforced when the default does not fit.
- `rules/extensions.json` holds the rules this repo adds for Kotlin layout, C and shell.

```sh
node scripts/extract-rules.mjs --sources rules/sources.json --root NOMNOMZBOT=<checkout> --root MEDIA_SERVER=<checkout> \
  --root ARCANUM=<checkout> --root PLAYER_KMP=<checkout> --root CODE_STANDARDS=. --out rules/source-rules.json
npm run rules:build
```

A new language needs a folder with a README in the same order, a row in `standards.json`, a job in `lint.yml` and a row in the table at the top. `npm test` checks the README.

## License

Apache-2.0. See [LICENSE](LICENSE).
