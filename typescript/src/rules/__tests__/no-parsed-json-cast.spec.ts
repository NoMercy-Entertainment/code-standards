// -----------------------------------------------------------------------------
//  Copyright (c) NoMercy Entertainment
//
//  Licensed under the Apache License, Version 2.0. See LICENSE for details.
//
//  SPDX-License-Identifier: Apache-2.0
// -----------------------------------------------------------------------------

import { RuleTester } from '@typescript-eslint/rule-tester';
import { afterAll, describe, it } from 'vitest';

import { noParsedJsonCast } from '../no-parsed-json-cast.js';

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester();

tester.run('no-parsed-json-cast', noParsedJsonCast, {
	valid: [
		'const frame = readFrame(JSON.parse(text));',
		'const value: JsonValue = JSON.parse(text);',
		'const value = JSON.parse(text) as unknown;',
		'const body = await response.json();',
		'const narrowed = value as Frame;',
		'const text = JSON.stringify(value) as Brand;',
	],
	invalid: [
		{
			code: 'const frame = JSON.parse(text) as Frame;',
			errors: [{ messageId: 'parsedJsonCast' }],
		},
		{
			code: 'const frame = <Frame>JSON.parse(text);',
			errors: [{ messageId: 'parsedJsonCast' }],
		},
		{
			code: 'async function load() {\n  return (await response.json()) as Frame;\n}',
			errors: [{ messageId: 'parsedJsonCast' }],
		},
		{
			code: 'const rows = (JSON.parse(text)) as Row[];',
			errors: [{ messageId: 'parsedJsonCast' }],
		},
	],
});
