# strict/no-repeated-template-call

A Vue template runs a call once. A value it needs more than once comes from a composable.

- Fixable: no.
- Needs type information: no.
- Source: [no-repeated-template-call.ts](../../src/rules/no-repeated-template-call.ts). Tests: [no-repeated-template-call.spec.ts](../../src/rules/__tests__/no-repeated-template-call.spec.ts).

## What it catches

The same call, with the same arguments, twice in one template.
The rule reports each repeat after the first. Spaces and line ends make no difference.

These do not count, because they do not run twice in one render:

- An event handler: `@click="open(id)"` runs at the press.
- A callback: the arrow in `ones.filter((one) => isOpen(one))` runs for its own list.
- Two branches of one `v-if`, `v-else-if` and `v-else` chain: only one of them is drawn. The condition itself does count, because it always runs.
- The same name in two `v-for` lists: each names its own item. Twice for one item does count.

## Why

A template runs again on every render, and each call in it runs again too.
With one named value there is one place to read, one place to change, and one run.

## Wrong

```vue
<h1 v-if="said(view.props.title)">
	{{ said(view.props.title) }}
</h1>
```

The message: `` `said(view.props.title)` runs more than once in this template; take its value once from a composable. ``

## Right

```vue
<script setup lang="ts">
const title = useWords(() => view.props.title);
</script>

<template>
	<h1 v-if="title">
		{{ title }}
	</h1>
</template>
```

In a `v-for`, let the composable give the list with the value already in each item.

## Options

None.

## When not to use it

Turn it off for a template whose calls must give a new value each time, such as a random id.
