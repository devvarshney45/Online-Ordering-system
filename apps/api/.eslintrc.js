module.exports = {
  extends: ['@restaurant-saas/eslint-config/nest'],
  root: true,
  env: {
    node: true,
    jest: true,
  },
  ignorePatterns: ['.eslintrc.js', 'dist'],
};
