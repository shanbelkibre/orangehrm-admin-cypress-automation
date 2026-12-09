// Verifies the Excel -> SheetJS -> cy.task pipeline. It does not open OrangeHRM, so it can run before any page object exists.
const WORKBOOKS = {
  'users.xlsx': ['ValidUsers', 'InvalidUsers', 'DuplicateUsers', 'SearchData'],
  'job-titles.xlsx': ['ValidTitles', 'InvalidTitles'],
  'pay-grades.xlsx': ['ValidGrades', 'SalaryBoundaries', 'InvalidSalaries'],
  'employment-status.xlsx': ['Statuses'],
  'job-categories.xlsx': ['Categories'],
  'work-shifts.xlsx': ['ValidShifts', 'InvalidShifts'],
};

describe('Excel data pipeline (SheetJS through cy.task)', () => {
  Object.entries(WORKBOOKS).forEach(([file, sheets]) => {
    it(`lists the expected worksheets in ${file}`, () => {
      cy.task('listExcelSheets', { file }).then((found) => {
        expect(found).to.have.members(sheets);
      });
    });

    sheets.forEach((sheet) => {
      it(`reads ${file} / ${sheet}`, () => {
        // strict:false lets this check pass before cypress.env.json is filled in
        cy.loadExcel(file, sheet, { requiredColumns: ['TestCaseID', 'ExpectedResult'], strict: false }).then((rows) => {
          expect(rows).to.have.length.greaterThan(0);
          rows.forEach((row) => {
            expect(row.TestCaseID, `TestCaseID in row ${row._row}`).to.match(/^TC-ADM-\d{3}$/);
            expect(JSON.stringify(row), `unreplaced <timestamp> in row ${row._row}`).not.to.contain('<timestamp>');
          });
        });
      });
    });
  });
});
