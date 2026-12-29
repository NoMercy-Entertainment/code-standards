// -----------------------------------------------------------------------------
//  Copyright (c) NoMercy Entertainment
//
//  Licensed under the Apache License, Version 2.0. See LICENSE for details.
//
//  SPDX-License-Identifier: Apache-2.0
// -----------------------------------------------------------------------------

import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils';

import { castRule } from './cast-rule.js';

function isNamed(node: TSESTree.Node, name: string): boolean {
	return node.type === AST_NODE_TYPES.Identifier && node.name === name;
}

// `JSON.parse(...)` or `<anything>.json()`: both give a value nobody has checked.
function isParsedJson(node: TSESTree.Expression): boolean {
	if (node.type === AST_NODE_TYPES.AwaitExpression)
		return isParsedJson(node.argument);

	if (node.type !== AST_NODE_TYPES.CallExpression)
		return false;

	const { callee } = node;

	if (callee.type !== AST_NODE_TYPES.MemberExpression)
		return false;

	if (isNamed(callee.property, 'json'))
		return node.arguments.length === 0;

	return isNamed(callee.object, 'JSON') && isNamed(callee.property, 'parse');
}

// Disallow a cast on parsed JSON. The cast claims a shape that the text may not have;
// a guard reads the value field by field. A cast to `unknown` claims nothing and passes.

export const noParsedJsonCast = castRule({
	type: 'problem',
	messageId: 'parsedJsonCast',
	message: 'Parsed JSON cast to `{{type}}`: read it through a guard that checks each field.',
	isBanned: (cast) =>
		cast.typeAnnotation.type !== AST_NODE_TYPES.TSUnknownKeyword &&
		isParsedJson(cast.expression),
});
