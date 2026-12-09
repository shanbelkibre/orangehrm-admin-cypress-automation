const PayGradePage = require('../../pages/PayGradePage');

describe('Job Management - Pay Grades', () => {
  const payGradePage = new PayGradePage();

  beforeEach(() => {
    cy.loginAsAdmin();
  });

  // REQ-ADM-008
  it('TC-ADM-024: creates a pay grade with a valid name', () => {
    cy.eachExcelRow(
      'pay-grades.xlsx',
      'ValidGrades',
      (row) => {
        payGradePage.visit();
        payGradePage.createPayGrade(row.PayGradeName);
        payGradePage.visit();
        payGradePage.assertListed(row.PayGradeName);
        payGradePage.deletePayGradeIfExists(row.PayGradeName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-024' }
    );
  });

  // REQ-ADM-008
  it('TC-ADM-025: rejects an empty pay grade name', () => {
    cy.eachExcelRow(
      'pay-grades.xlsx',
      'InvalidSalaries',
      (row) => {
        payGradePage.visit();
        payGradePage.clickAdd();
        payGradePage.fillName(row.PayGradeName);
        payGradePage.clickSave();
        // verified on 2026-12-09: shows "Required" beneath Name
        payGradePage.assertFieldError('Required');
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-025' }
    );
  });

  // REQ-ADM-008
  it('TC-ADM-026: edits a pay grade name and verifies persistence after reload', () => {
    cy.eachExcelRow(
      'pay-grades.xlsx',
      'ValidGrades',
      (row) => {
        payGradePage.visit();
        payGradePage.createPayGrade(row.PayGradeName);
        payGradePage.visit();
        payGradePage.editPayGradeName(row.PayGradeName, row.EditedName);
        payGradePage.visit();
        cy.reload();
        payGradePage.assertListed(row.EditedName);
        payGradePage.assertNotListed(row.PayGradeName);
        payGradePage.deletePayGradeIfExists(row.EditedName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-026' }
    );
  });

  // REQ-ADM-009
  it('TC-ADM-027: adds a currency with valid minimum and maximum salary', () => {
    cy.eachExcelRow(
      'pay-grades.xlsx',
      'ValidGrades',
      (row) => {
        payGradePage.visit();
        payGradePage.createPayGrade(row.PayGradeName);
        payGradePage.addCurrency(row.Currency, row.MinSalary, row.MaxSalary);
        payGradePage.admin.assertSuccessToast('Successfully Saved');
        // verified on 2026-12-09: currency shows without code prefix and salaries are formatted with commas and .00
        payGradePage.assertCurrencyListed(row.Currency, row.MinSalary, row.MaxSalary);
        payGradePage.deletePayGradeIfExists(row.PayGradeName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-027' }
    );
  });

  // REQ-ADM-009
  it('TC-ADM-028: rejects maximum salary equal to minimum salary', () => {
    cy.eachExcelRow(
      'pay-grades.xlsx',
      'SalaryBoundaries',
      (row) => {
        payGradePage.visit();
        payGradePage.createPayGrade(row.PayGradeName);
        payGradePage.addCurrency(row.Currency, row.MinSalary, row.MaxSalary);
        // verified on 2026-12-09: Max == Min is rejected with "Should be higher than Minimum Salary"
        payGradePage.assertFieldError('Should be higher than Minimum Salary');
        payGradePage.assertCurrencyTableEmpty();
        payGradePage.deletePayGradeIfExists(row.PayGradeName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-028' }
    );
  });

  // REQ-ADM-009
  it('TC-ADM-029: rejects maximum salary one unit below minimum salary', () => {
    cy.eachExcelRow(
      'pay-grades.xlsx',
      'SalaryBoundaries',
      (row) => {
        payGradePage.visit();
        payGradePage.createPayGrade(row.PayGradeName);
        payGradePage.addCurrency(row.Currency, row.MinSalary, row.MaxSalary);
        // verified on 2026-12-09: Max < Min shows "Should be higher than Minimum Salary"
        payGradePage.assertFieldError('Should be higher than Minimum Salary');
        payGradePage.assertCurrencyTableEmpty();
        payGradePage.deletePayGradeIfExists(row.PayGradeName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-029' }
    );
  });

  // REQ-ADM-009
  it('TC-ADM-030: accepts maximum salary one unit above minimum salary', () => {
    cy.eachExcelRow(
      'pay-grades.xlsx',
      'SalaryBoundaries',
      (row) => {
        payGradePage.visit();
        payGradePage.createPayGrade(row.PayGradeName);
        payGradePage.addCurrency(row.Currency, row.MinSalary, row.MaxSalary);
        payGradePage.admin.assertSuccessToast('Successfully Saved');
        payGradePage.assertCurrencyListed(row.Currency, row.MinSalary, row.MaxSalary);
        payGradePage.deletePayGradeIfExists(row.PayGradeName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-030' }
    );
  });

  // REQ-ADM-009
  it('TC-ADM-031: rejects non-numeric and negative salary values', () => {
    cy.eachExcelRow(
      'pay-grades.xlsx',
      'InvalidSalaries',
      (row) => {
        payGradePage.visit();
        payGradePage.createPayGrade(row.PayGradeName);
        payGradePage.addCurrency(row.Currency, row.MinSalary, row.MaxSalary);
        // verified on 2026-12-09: non-numeric and negative salaries show "Should be a valid number (xxx.xx)"
        payGradePage.assertFieldError('Should be a valid number (xxx.xx)');
        payGradePage.assertCurrencyTableEmpty();
        payGradePage.deletePayGradeIfExists(row.PayGradeName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-031' }
    );
  });

  // TC-ADM-032 (REQ-ADM-009): Planned – Manual (salary beyond numeric field limit; do not automate).
});
