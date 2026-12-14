export default [
  { rules: {
    'no-nested-ternary': 'error',
    'vue/html-indent': ['error', 2],
    'app/body-shape': 'error',
    'no-undef': 'off',
    'no-restricted-syntax': [
      'error',
      {
        selector: 'ArrayExpression',
        message: 'Join lists with merge(a, b) from the helper.',
      },
    ],
  } },
];
