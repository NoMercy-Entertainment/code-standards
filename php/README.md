# PHP

Laravel Pint with the `laravel` preset, as `saas/nomercy-tv` uses it (`composer.json` require-dev `laravel/pint ^1.18`; `CLAUDE.md` "Laravel Pint for formatting").

| File | Goes to | Holds |
|---|---|---|
| `pint.json` | `pint.json` in the repo root | The `laravel` preset, with `indentation_type` off so tabs are allowed. |

Indent is a tab shown 4 wide, from the root `.editorconfig` (the `*` section covers `.php`).
Pint cannot enforce tabs, so the editor does. `indentation_type` is the one rule it would otherwise force to 4 spaces.

Run: `pint --test --config pint.json`. The lint workflow runs it when `php: true`.

No PHPStan or Larastan config exists in `saas/nomercy-tv`, so none is standardised here.
