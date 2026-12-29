// -----------------------------------------------------------------------------
//  Copyright (c) NoMercy Entertainment
//
//  Licensed under the Apache License, Version 2.0. See LICENSE for details.
//
//  SPDX-License-Identifier: Apache-2.0
// -----------------------------------------------------------------------------

import { RuleTester } from '@typescript-eslint/rule-tester';
import { afterAll, describe, it } from 'vitest';
import * as vueParser from 'vue-eslint-parser';

import { noRepeatedTemplateCall } from '../no-repeated-template-call.js';

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester({ languageOptions: { parser: vueParser } });

const inTemplate = (html: string) => ({
	code: `<template>${html}</template>`,
	filename: 'Example.vue',
});

const repeated = (call: string) => ({
	messageId: 'repeated',
	data: { call },
} as const);

tester.run('no-repeated-template-call', noRepeatedTemplateCall, {
	valid: [
		// The value came from a composable, so nothing is called here.
		inTemplate('<h1 v-if="title" class="title">{{ title }}</h1>'),
		// Other arguments give another value.
		inTemplate('<p :title="said(title)">{{ said(text) }}</p>'),
		// A handler runs at the press, not at the render.
		inTemplate('<a @click="open(id)" /><b @click="open(id)" />'),
		inTemplate('<a @click="() => open(id)" /><b @click="() => open(id)" />'),
		// A callback runs once for each item of its own list.
		inTemplate('<a :list="ones.filter((one) => isOpen(one))" /><b :list="twos.filter((one) => isOpen(one))" />'),
		// Only one branch of a chain is drawn.
		inTemplate('<a v-if="small" :list="filled()" /><b v-else-if="wide" :list="filled()" /><i v-else :list="filled()" />'),
		// The same words name another item in another list.
		inTemplate('<a v-for="one in ones" :title="said(one)" /><b v-for="one in twos" :title="said(one)" />'),
		// A script has its own rules.
		{ code: 'const first = said(title); const second = said(title);', filename: 'example.ts' },
	],
	invalid: [
		{
			// The example behind the decision, 2026-12-29.
			...inTemplate('<h1 v-if="said(view.props.title)" class="title">{{ said(view.props.title) }}</h1>'),
			errors: [repeated('said(view.props.title)')],
		},
		{
			// The layout of the source does not hide a repeat, and each repeat is reported.
			...inTemplate('<p :title="said( title )">{{ said(title) }}</p><b>{{ said(title) }}</b>'),
			errors: [repeated('said(title)'), repeated('said(title)')],
		},
		{
			// The outer call is reported, not the one inside it too.
			...inTemplate('<a :title="said(nameOf(one))" /><b :title="said(nameOf(one))" />'),
			errors: [repeated('said(nameOf(one))')],
		},
		{
			// Twice for one item of a list.
			...inTemplate('<a v-for="one in ones" :title="said(one.title)">{{ said(one.title) }}</a>'),
			errors: [repeated('said(one.title)')],
		},
		{
			// In a list, but the same for every item, and drawn outside it as well.
			...inTemplate('<b>{{ said(title) }}</b><a v-for="one in ones" :title="said(title)" />'),
			errors: [repeated('said(title)')],
		},
		{
			// The condition of a chain runs before the branch that is drawn.
			...inTemplate('<a v-if="said(title)" /><b v-else :title="said(title)" />'),
			errors: [repeated('said(title)')],
		},
		{
			// Two chains beside each other are both drawn.
			...inTemplate('<a v-if="small" :list="filled()" /><p /><b v-if="wide" :list="filled()" />'),
			errors: [repeated('filled()')],
		},
	],
});
