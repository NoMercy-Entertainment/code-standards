# PHP

The PHP standard is Laravel Pint with the `laravel` preset.

[All languages](../README.md)

## Set up

| Copy | To | Your copy must |
|---|---|---|
| `pint.json` | the repo root | be identical |

```sh
composer require --dev laravel/pint
```

## What it sets

The `laravel` preset, with one rule off: `indentation_type`. That rule would force 4 spaces, and our indent is a tab.
Pint cannot enforce tabs, so the shared `.editorconfig` does that in your editor.

## Rules

Pint's [`laravel` preset](https://laravel.com/docs/pint#presets) is the rule list. There is no PHPStan or Larastan config in this standard.

## Check

```sh
vendor/bin/pint --test --config pint.json
```

In CI: `php: true`. See [lint in CI](../README.md#lint-in-ci).

## Work on it

After a change to `pint.json`, run `npm test` in the root of this repo.
