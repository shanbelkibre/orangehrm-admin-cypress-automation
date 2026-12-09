const JobTitlePage = require('../../pages/JobTitlePage');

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
  // TODO: Job Title maximum length limit (MAX) is To be verified on the demo; no Excel rows in job-titles.xlsx yet.
  it.skip('TC-ADM-022: validates job title maximum length boundary', () => {});

  // TC-ADM-023 (REQ-ADM-007): Planned – Manual (near-duplicate spaces/case; not automated).
});
