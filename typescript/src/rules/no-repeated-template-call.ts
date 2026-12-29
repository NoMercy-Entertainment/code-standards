// -----------------------------------------------------------------------------
//  Copyright (c) NoMercy Entertainment
//
//  Licensed under the Apache License, Version 2.0. See LICENSE for details.
//
//  SPDX-License-Identifier: Apache-2.0
// -----------------------------------------------------------------------------

import { ESLintUtils, type TSESLint } from '@typescript-eslint/utils';
import type { AST } from 'vue-eslint-parser';

// Decision (2026-12-29): `v-if="said(title)"` beside `{{ said(title) }}` runs the same call twice
// on every render. A composable gives the value once, and the template only reads it.

interface TemplateServices {
	defineTemplateBodyVisitor: (visitor: {
		CallExpression: (call: AST.ESLintCallExpression) => void;
	}) => TSESLint.RuleListener;
	getTemplateBodyTokenStore: () => {
		getTokens: (node: AST.Node) => AST.Token[];
	};
}

/** A place where a call runs: its item of a list, and the branches it is drawn in. */
interface Place {
	list: AST.VElement | undefined;
	branches: Map<AST.VElement, AST.VElement>;
}

const branchNames = new Set(['if', 'else-if', 'else']);

function directiveOf(element: AST.VElement, names: ReadonlySet<string>): string | undefined {
	for (const { directive, key } of element.startTag.attributes) {
		if (directive && names.has(key.name.name))
			return key.name.name;
	}

	return undefined;
}

function elementsBeside(element: AST.VElement): AST.VElement[] {
	const elements: AST.VElement[] = [];

	for (const child of element.parent.children) {
		if (child.type === 'VElement') {
			elements.push(child);
		}
	}

	return elements;
}

// The element with the v-if that starts the chain of this branch.
function chainOf(branch: AST.VElement): AST.VElement {
	const siblings = elementsBeside(branch);
	let index = siblings.indexOf(branch);

	while (index > 0 && directiveOf(siblings[index] ?? branch, branchNames) !== 'if') {
		index -= 1;
	}

	return siblings[index] ?? branch;
}

/** The value that holds the call in the template; undefined for a call that does not run at the render. */
function containerOf(call: AST.ESLintCallExpression): AST.VExpressionContainer | undefined {
	let node: AST.Node | null | undefined = call.parent;

	while (node && node.type !== 'VExpressionContainer') {
		if (
			node.type === 'ArrowFunctionExpression' ||
			node.type === 'FunctionExpression' ||
			node.type === 'VOnExpression'
		)
			return undefined;

		node = node.parent;
	}

	return node?.type === 'VExpressionContainer' && directiveNameOf(node) !== 'on'
		? node
		: undefined;
}

function directiveNameOf({ parent }: AST.VExpressionContainer): string | undefined {
	return parent.type === 'VAttribute' && parent.directive
		? parent.key.name.name
		: undefined;
}

function placeOf(call: AST.ESLintCallExpression, container: AST.VExpressionContainer): Place {
	const [start, end] = call.range;
	const names = container.references
		.filter(({ id }) => id.range[0] >= start && id.range[1] <= end)
		.map(({ id }) => id.name);
	// The condition of a branch runs whether or not its own element is drawn.
	const isCondition = branchNames.has(directiveNameOf(container) ?? '');
	const place: Place = { list: undefined, branches: new Map() };
	let isOwnElement = true;

	for (let node: AST.Node | null | undefined = container; node; node = node.parent) {
		if (node.type !== 'VElement') continue;

		if (node.variables.some(({ id }) => names.includes(id.name))) {
			place.list ??= node;
		}

		if (directiveOf(node, branchNames) !== undefined && !(isOwnElement && isCondition)) {
			place.branches.set(chainOf(node), node);
		}

		isOwnElement = false;
	}

	return place;
}

// Both run in one render: the same item, and no chain that draws only one of them.
function runTogether(one: Place, other: Place): boolean {
	return one.list === other.list &&
		[...one.branches].every(([chain, branch]) =>
			(other.branches.get(chain) ?? branch) === branch);
}

function isInside(call: AST.ESLintCallExpression, outer: AST.ESLintCallExpression): boolean {
	return call.range[0] >= outer.range[0] && call.range[1] <= outer.range[1];
}

export const noRepeatedTemplateCall = ESLintUtils.RuleCreator.withoutDocs({
	meta: {
		type: 'suggestion',
		schema: [],
		messages: {
			repeated: '`{{call}}` runs more than once in this template; take its value once from a composable.',
		},
	},
	defaultOptions: [],
	create(context) {
		const services = context.sourceCode.parserServices as Partial<TemplateServices> | undefined;

		if (!services?.defineTemplateBodyVisitor || !services.getTemplateBodyTokenStore)
			return {};

		const tokens = services.getTemplateBodyTokenStore();
		const seen = new Map<string, Place[]>();
		const reported: AST.ESLintCallExpression[] = [];

		function check(call: AST.ESLintCallExpression): void {
			const container = containerOf(call);

			if (!container || reported.some((outer) => isInside(call, outer))) return;

			const words = tokens.getTokens(call).map(({ value }) => value);
			const text = words.join('');
			const place = placeOf(call, container);
			const earlier = seen.get(text) ?? [];

			seen.set(text, [...earlier, place]);

			if (earlier.some((other) => runTogether(place, other))) {
				reported.push(call);

				context.report({
					loc: call.loc,
					messageId: 'repeated',
					data: { call: text },
				});
			}
		}

		return services.defineTemplateBodyVisitor({ CallExpression: check });
	},
});
