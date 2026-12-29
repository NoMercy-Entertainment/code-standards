// -----------------------------------------------------------------------------
//  Copyright (c) NoMercy Entertainment
//
//  Licensed under the Apache License, Version 2.0. See LICENSE for details.
//
//  SPDX-License-Identifier: Apache-2.0
// -----------------------------------------------------------------------------

import { ESLintUtils, type TSESLint, type TSESTree } from '@typescript-eslint/utils';

export type Cast = TSESTree.TSAsExpression | TSESTree.TSTypeAssertion;

interface CastRule<MessageId extends string> {
	type: 'problem' | 'suggestion';
	messageId: MessageId;
	// The text of the report; `{{type}}` is the type the cast names.
	message: string;
	isBanned: (cast: Cast) => boolean;
}

// A rule that reports each `value as T` and `<T>value` the given test bans.
export function castRule<MessageId extends string>(rule: CastRule<MessageId>) {
	const messages: Record<string, string> = { [rule.messageId]: rule.message };

	return ESLintUtils.RuleCreator.withoutDocs({
		meta: {
			type: rule.type,
			schema: [],
			messages,
		},
		defaultOptions: [],
		create(context: TSESLint.RuleContext<string, []>) {
			function check(node: Cast): void {
				if (!rule.isBanned(node)) return;

				context.report({
					node,
					messageId: rule.messageId,
					data: { type: context.sourceCode.getText(node.typeAnnotation) },
				});
			}

			return {
				TSAsExpression: check,
				TSTypeAssertion: check,
			};
		},
	});
}
