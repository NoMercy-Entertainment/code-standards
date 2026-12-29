# strict/no-parsed-json-cast

Bans a cast on parsed JSON. Read the value through a guard.

- Fixable: no.
- Needs type information: no.
- Off in test files (the `testFiles` option).
- Source: [no-parsed-json-cast.ts](../../src/rules/no-parsed-json-cast.ts). Tests: [no-parsed-json-cast.spec.ts](../../src/rules/__tests__/no-parsed-json-cast.spec.ts).

## What it catches

A cast, in `as T` or `<T>` form, applied straight to `JSON.parse(...)` or to a `.json()` call, with or without `await`.

## Why

Parsed JSON comes from a server, a file or storage.
The cast claims a shape, and nothing checks that the text has it.
A wrong text then fails far from the place that read it.
A guard checks each field and gives no value for a wrong text.

## Wrong

```ts
const frame = JSON.parse(text) as Frame;
const body = (await response.json()) as Frame;
```

The message: ``Parsed JSON cast to `Frame`: read it through a guard that checks each field.``

## Right

```ts
const value: JsonValue = JSON.parse(text);
const frame = readFrame(value);
```

A cast to `unknown` claims no shape, so the rule passes it: `JSON.parse(text) as unknown`.

## Options

None.

## When not to use it

Tests cast parsed fixtures on purpose, so `strict()` turns the rule off in test files.
