const JobTitlePage = require('../../pages/JobTitlePage');

function buildBoundaryTitle(baseTitle, targetLength) {
  return baseTitle.padEnd(targetLength, 'x').slice(0, targetLength);
}

describe('Job Management - Job Titles', () => {
  const jobTitlePage = new JobTitlePage();

  beforeEach(() => {
    cy.loginAsAdmin();
  });

  // REQ-ADM-007
  it('TC-ADM-018: creates a job title with valid details', () => {
    cy.eachExcelRow(
      'job-titles.xlsx',
      'ValidTitles',
      (row) => {
        jobTitlePage.visit();
        jobTitlePage.createJobTitle(row.JobTitle, row.Description);
        jobTitlePage.assertListed(row.JobTitle);
        jobTitlePage.deleteJobTitleIfExists(row.JobTitle);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-018' }
    );
  });

  // REQ-ADM-007
  it('TC-ADM-019: rejects an empty job title', () => {
    cy.eachExcelRow(
      'job-titles.xlsx',
      'InvalidTitles',
      (row) => {
        jobTitlePage.visit();
        jobTitlePage.clickAdd();
        jobTitlePage.fillForm(row.JobTitle, row.Description);
        jobTitlePage.clickSave();
        // verified on 2026-12-09: shows "Required" beneath Job Title
        jobTitlePage.assertFieldError('Job Title', 'Required');
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-019' && r.Scenario === 'Empty' }
    );
  });

  // REQ-ADM-007
  it('TC-ADM-020: rejects a duplicate job title', () => {
    cy.eachExcelRow(
      'job-titles.xlsx',
      'InvalidTitles',
      (row) => {
        jobTitlePage.visit();
        jobTitlePage.createJobTitle(row.JobTitle, row.Description);
        jobTitlePage.clickAdd();
        jobTitlePage.fillForm(row.JobTitle, row.Description);
        jobTitlePage.clickSave();
        // verified on 2026-12-09: duplicate job title shows "Already exists"
        jobTitlePage.assertFieldError('Job Title', 'Already exists');
        jobTitlePage.clickCancel();
        jobTitlePage.assertSingleOccurrence(row.JobTitle);
        jobTitlePage.deleteJobTitleIfExists(row.JobTitle);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-020' && r.Scenario === 'DuplicateExact' }
    );
  });

  // REQ-ADM-007
  it('TC-ADM-021: edits a job title and verifies persistence after reload', () => {
    cy.eachExcelRow(
      'job-titles.xlsx',
      'ValidTitles',
      (row) => {
        jobTitlePage.visit();
        jobTitlePage.createJobTitle(row.JobTitle, row.Description);
        jobTitlePage.editJobTitle(row.JobTitle, row.EditedTitle);
        cy.reload();
        jobTitlePage.visit();
        jobTitlePage.assertListed(row.EditedTitle);
        jobTitlePage.assertNotListed(row.JobTitle);
        jobTitlePage.deleteJobTitleIfExists(row.EditedTitle);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-021' }
    );
  });

  // REQ-ADM-007
  it('TC-ADM-022: validates job title maximum length boundary', () => {
    // verified on 2026-12-10 on OrangeHRM OS 5.9.1:
    // Job Title enforces MAX=100 ("Should not exceed 100 characters" at 101 chars; 100 chars is saved).
    cy.eachExcelRow(
      'job-titles.xlsx',
      'ValidTitles',
      (row) => {
        const targetLength = Number(row.Notes.split(':').pop());
        const boundaryTitle = buildBoundaryTitle(row.JobTitle, targetLength);
        jobTitlePage.visit();
        jobTitlePage.createJobTitle(boundaryTitle, row.Description);
        jobTitlePage.assertListed(boundaryTitle);
        jobTitlePage.deleteJobTitleIfExists(boundaryTitle);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-022' }
    );

    cy.eachExcelRow(
      'job-titles.xlsx',
      'InvalidTitles',
      (row) => {
        const targetLength = Number(row.Notes.split(':').pop());
        const boundaryTitle = buildBoundaryTitle(row.JobTitle, targetLength);
        jobTitlePage.visit();
        jobTitlePage.clickAdd();
        jobTitlePage.fillForm(boundaryTitle, row.Description);
        jobTitlePage.clickSave();
        jobTitlePage.assertFieldError('Job Title', 'Should not exceed 100 characters');
        jobTitlePage.clickCancel();
        jobTitlePage.assertNotListed(boundaryTitle);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-022' && r.Scenario === 'MaxPlusOne' }
    );
  });

  // TC-ADM-023 (REQ-ADM-007): Planned – Manual (near-duplicate spaces/case; not automated).
});
