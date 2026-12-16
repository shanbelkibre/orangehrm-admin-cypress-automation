const { defineConfig } = require('cypress');
const { readSheet, listSheets } = require('./cypress/support/excel-reader');

module.exports = defineConfig({
  projectId: "kb1aa3",
  video: true,
  pageLoadTimeout: 120000,
  retries: {
    runMode: 1,
    openMode: 0,
  },
  e2e: {
    baseUrl: 'https://opensource-demo.orangehrmlive.com',
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    downloadsFolder: 'cypress/downloads',
    setupNodeEvents(on, config) {
      on('task', {
        readExcel(args) {
          return readSheet(args, config.env);
        },
        listExcelSheets({ file }) {
          return listSheets(file);
        },
      });
      return config;
    },
  },
});
