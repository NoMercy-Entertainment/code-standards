# Kotlin

The Kotlin standard is one detekt config. ktlint reads its settings from the shared `.editorconfig`.

[All languages](../README.md)

## Set up

| Copy | To | Your copy must |
|---|---|---|
| `detekt.yml` | `config/detekt/detekt.yml` | be identical |

Point the detekt plugin in your Gradle build at that file.

## What it sets

| Area | Limit |
|---|---|
| Function | 40 lines, 5 parameters, 3 levels deep, 3 returns, 2 throws |
| Constructor | 7 parameters |
| Class | 400 lines, 15 functions |
| Complexity | cognitive 15, cyclomatic 10, 3 parts in one condition |
| Line | 120 columns (ktlint) |

The limits are stricter than detekt's own. A finding fails the run, and there is no baseline.

## Rules

- No `!!`, no unsafe cast, no `lateinit`.
- A catch names its error and does something with it.
- No unscoped coroutines, and no sleep where a delay belongs.
- No class called `Manager`, `Helper`, `Util`, `Utils`, `Data` or `Info`.
- No unnamed numbers, no unused code, no `TODO:`, `FIXME:` or `STOPSHIP:`.

[`detekt.yml`](detekt.yml) holds all of them, with the reason beside many. They are also the `kotlin` rows in [RULES.md](../RULES.md).

## Check

```sh
ktlint "**/*.kt" "**/*.kts"
./gradlew detekt
```

In CI: `kotlin: true`. See [lint in CI](../README.md#lint-in-ci).

## Work on it

After a change to `detekt.yml`, run `npm run rules:check` in the root of this repo.
