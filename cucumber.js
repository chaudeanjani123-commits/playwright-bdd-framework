// Cucumber configuration: load TypeScript support, all feature files, and JSON results.
module.exports = {
  default: {
    requireModule: ['tsx/cjs'],
    require: ['step-definitions/**/*.ts', 'hooks/**/*.ts'],
    format: ['progress', 'json:reports/cucumber-report.json'],
  },
};
