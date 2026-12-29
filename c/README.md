# C and C++

The C and C++ standard is one layout file and one check file.

[All languages](../README.md)

## Set up

| Copy | To | Your copy must |
|---|---|---|
| `.clang-format` | the repo root | be identical |
| `.clang-tidy` | the repo root | be identical |

## What it sets

| File | Holds |
|---|---|
| `.clang-format` | LLVM style with tabs shown 4 wide, 100 columns, and no function, `if` or loop on one line. |
| `.clang-tidy` | The checks below. Every finding is an error. |

## Rules

- A function has at most 40 lines, 5 parameters and 3 levels of nesting.
- Every body has braces.
- No unnamed numbers.
- Classes are `CamelCase`, functions and variables `camelBack`, constants `UPPER_CASE`.
- The `bugprone` and `performance` checks of clang-tidy are on.

They are the `c` rows in [RULES.md](../RULES.md).

## Check

```sh
clang-format --dry-run --Werror <files>
clang-tidy <files> -p <build folder>
```

In CI: `c: true`. See [lint in CI](../README.md#lint-in-ci).

## Work on it

After a change to a config file, run `npm run rules:check` in the root of this repo.
