// Browser-side helpers (run inside Cypress). They call the Node tasks defined in cypress.config.js.

// cy.loadExcel('users.xlsx', 'ValidUsers')  ->  yields an array of row objects
Cypress.Commands.add('loadExcel', (file, sheet, options = {}) => {
  // log:false keeps resolved passwords and other row values out of the command log
  return cy.task('readExcel', { file, sheet, ...options }, { log: false });
});

// cy.eachExcelRow('job-titles.xlsx', 'ValidTitles', (row, index) => { ...cy commands using row... }, { filter: (r) => r.TestCaseID === 'TC-ADM-018' })
Cypress.Commands.add('eachExcelRow', (file, sheet, callback, options = {}) => {
  const { filter, ...taskOptions } = options;
  cy.loadExcel(file, sheet, taskOptions).then((rows) => {
    const selected = typeof filter === 'function' ? rows.filter(filter) : rows;
    expect(selected, `rows selected from ${file} / ${sheet}`).to.have.length.greaterThan(0);
    selected.forEach((row, index) => {
      cy.log(`Data row: ${row.TestCaseID || ''} (Excel row ${row._row})`);
      callback(row, index);
    });
  });
});
