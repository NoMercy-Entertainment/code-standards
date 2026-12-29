# C#

The C# standard has two parts: config files you copy, and the [`NoMercy.Strict`](strict/README.md) package with our own rules.

[All languages](../README.md)

## Set up

| Copy | To | Your copy must |
|---|---|---|
| `.globalconfig` | the repo root | be identical |
| `Directory.Build.props` | the repo root | hold every property with the same value; add your own, such as version and authors |

Remove every `csharp_*` and `dotnet_*` key from your own `.editorconfig`. Such a key beats a global config, so a leftover copy would hide a drift.

Then add the package. [Its page](strict/README.md) shows how.

## What it sets

| File | Holds |
|---|---|
| `.globalconfig` | Style and naming, as errors: explicit types and never `var`, file-scoped namespaces, collection expressions, no unused usings. |
| `Directory.Build.props` | Nullable on, every warning an error, code style checked inside the build. |
| `NoMercy.Strict` | The house rules, as analyzers. |

## Rules

[The house rules](strict/README.md#rules) have their own table. The style rules are the `csharp` rows in [RULES.md](../RULES.md).

## Check

```sh
dotnet build --no-incremental
dotnet format style --verify-no-changes --severity warn
dotnet format whitespace --verify-no-changes
dotnet csharpier check .    # only when your repo uses CSharpier
```

In CI: `csharp: true`, and `csharpier: true` when your repo uses it. See [lint in CI](../README.md#lint-in-ci).

## Work on it

The package has its own code and tests in [`strict/`](strict/README.md#work-on-it).
After a change to a config file, run `npm run rules:check` in the root of this repo.
