const EmploymentStatusPage = require('../../pages/EmploymentStatusPage');

describe('Job Management - Employment Status', () => {
  const empStatusPage = new EmploymentStatusPage();

  beforeEach(() => {
    cy.loginAsAdmin();
  });

  // REQ-ADM-010
  it('TC-ADM-033: creates an employment status with a valid name', () => {
    cy.eachExcelRow(
      'employment-status.xlsx',
      'Statuses',
      (row) => {
        empStatusPage.visit();
        empStatusPage.createStatus(row.StatusName);
        empStatusPage.assertListed(row.StatusName);
        empStatusPage.deleteStatusIfExists(row.StatusName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-033' && r.Scenario === 'Valid' }
    );
  });

  // REQ-ADM-010
  it('TC-ADM-034: rejects an empty employment status name', () => {
    cy.eachExcelRow(
      'employment-status.xlsx',
      'Statuses',
      (row) => {
        empStatusPage.visit();
        empStatusPage.clickAdd();
        empStatusPage.fillName(row.StatusName);
        empStatusPage.clickSave();
        // verified on 2026-12-09: shows "Required" beneath Name
        empStatusPage.assertFieldError('Required');
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-034' && r.Scenario === 'Empty' }
    );
  });

  // REQ-ADM-010
  it('TC-ADM-035: rejects a duplicate employment status name', () => {
    cy.eachExcelRow(
      'employment-status.xlsx',
      'Statuses',
      (row) => {
        empStatusPage.visit();
        empStatusPage.createStatus(row.StatusName);
        empStatusPage.clickAdd();
        empStatusPage.fillName(row.StatusName);
        empStatusPage.clickSave();
        // verified on 2026-12-09: duplicate employment status shows "Already exists"
        empStatusPage.assertFieldError('Already exists');
        empStatusPage.clickCancel();
        empStatusPage.assertSingleOccurrence(row.StatusName);
        empStatusPage.deleteStatusIfExists(row.StatusName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-035' && r.Scenario === 'DuplicateExact' }
    );
  });

  // REQ-ADM-010
  it('TC-ADM-036: edits an employment status and verifies persistence after reload', () => {
    cy.eachExcelRow(
      'employment-status.xlsx',
      'Statuses',
      (row) => {
        empStatusPage.visit();
        empStatusPage.createStatus(row.StatusName);
        empStatusPage.editStatus(row.StatusName, row.EditedName);
        cy.reload();
        empStatusPage.visit();
        empStatusPage.assertListed(row.EditedName);
        empStatusPage.assertNotListed(row.StatusName);
        empStatusPage.deleteStatusIfExists(row.EditedName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-036' && r.Scenario === 'Edit' }
    );
  });

  // TC-ADM-037 (REQ-ADM-010): Planned – Manual (case-variant duplicate status; do not automate).
});
