// -----------------------------------------------------------------------------
//  Copyright (c) NoMercy Entertainment
//
//  Licensed under the Apache License, Version 2.0. See LICENSE for details.
//
//  SPDX-License-Identifier: Apache-2.0
// -----------------------------------------------------------------------------

import { AST_NODE_TYPES, type TSESTree } from '@typescript-eslint/utils';

import { castRule } from './cast-rule.js';

// Disallow `{ ... } as SomeType` on an object literal. The type belongs at the construction
// site: a typed const, a typed parameter or the return type. `as const` is exempt.

function isAsConst(annotation: TSESTree.TypeNode): boolean {
	return (
		annotation.type === AST_NODE_TYPES.TSTypeReference &&
		annotation.typeName.type === AST_NODE_TYPES.Identifier &&
		annotation.typeName.name === 'const'
	);
}

export const noObjectLiteralCast = castRule({
	type: 'suggestion',
	messageId: 'literalCast',
	message: 'Cast on an object literal — type it at construction (typed const / parameter / return type) instead of `as {{type}}`.',
	isBanned: (cast) =>
		cast.expression.type === AST_NODE_TYPES.ObjectExpression && !isAsConst(cast.typeAnnotation),
});
