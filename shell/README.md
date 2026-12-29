# Shell

The shell standard is one shellcheck config. shfmt reads its settings from the shared `.editorconfig`.

[All languages](../README.md)

## Set up

| Copy | To | Your copy must |
|---|---|---|
| `.shellcheckrc` | the repo root | be identical |

## What it sets

Scripts are Bash. On top of the shellcheck defaults, five optional checks are on. The layout is one tab per level.

## Rules

- Use `[[ ... ]]`, not `[ ... ]`.
- Quote every variable, also when it looks safe.
- Do not test a variable without `-n` or `-z`.
- Do not use an uppercase variable that nothing sets.
- Do not hide the exit code of a command inside another one.

They are the `shell` rows in [RULES.md](../RULES.md).

## Check

```sh
shellcheck <files>
shfmt -i 0 -d <files>
```

In CI: `shell: true`. See [lint in CI](../README.md#lint-in-ci).

## Work on it

After a change to `.shellcheckrc`, run `npm run rules:check` in the root of this repo.
