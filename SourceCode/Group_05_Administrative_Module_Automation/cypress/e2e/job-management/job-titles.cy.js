const JobTitlePage = require('../../pages/JobTitlePage');

describe('Job Management - Job Titles', () => {
  const jobTitlePage = new JobTitlePage();

  let createdTitles = [];

  beforeEach(() => {
    createdTitles = [];
    cy.loginAsAdmin();
  });

  afterEach(() => {
    createdTitles.forEach((title) => {
      jobTitlePage.deleteJobTitleIfExists(title);
    });
  });

  // REQ-ADM-007
  it('TC-ADM-018: creates a job title with valid details', () => {
    cy.eachExcelRow(
      'job-titles.xlsx',
      'ValidTitles',
      (row) => {
        createdTitles.push(row.JobTitle);
        jobTitlePage.visit();
        jobTitlePage.createJobTitle(row.JobTitle, row.Description);
        jobTitlePage.assertListed(row.JobTitle);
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
        createdTitles.push(row.JobTitle);
        jobTitlePage.visit();
        jobTitlePage.createJobTitle(row.JobTitle, row.Description);
        jobTitlePage.clickAdd();
        jobTitlePage.fillForm(row.JobTitle, row.Description);
        jobTitlePage.clickSave();
        // verified on 2026-12-09: duplicate job title shows "Already exists"
        jobTitlePage.assertFieldError('Job Title', 'Already exists');
        jobTitlePage.clickCancel();
        jobTitlePage.assertSingleOccurrence(row.JobTitle);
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
        // After editing, the original title is gone and the edited title exists.
        // Register the edited title for cleanup; the original is no longer in the DB.
        createdTitles.push(row.EditedTitle);
        jobTitlePage.visit();
        jobTitlePage.createJobTitle(row.JobTitle, row.Description);
        jobTitlePage.editJobTitle(row.JobTitle, row.EditedTitle);
        cy.reload();
        jobTitlePage.visit();
        jobTitlePage.assertListed(row.EditedTitle);
        jobTitlePage.assertNotListed(row.JobTitle);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-021' }
    );
  });

  // REQ-ADM-007
  it('TC-ADM-022: validates job title maximum length boundary', () => {
    // verified on 2026-12-10 on OrangeHRM OS 5.9.1:
    // Job Title enforces MAX=100 ("Should not exceed 100 characters" at 101 chars; 100 chars is saved).
    // The exact boundary values are stored in the BoundaryTitle column of the Excel workbook.
    cy.eachExcelRow(
      'job-titles.xlsx',
      'ValidTitles',
      (row) => {
        // BoundaryTitle column holds the exactly-100-char title (uses <timestamp> for uniqueness).
        const boundaryTitle = row.BoundaryTitle;
        createdTitles.push(boundaryTitle);
        jobTitlePage.visit();
        jobTitlePage.createJobTitle(boundaryTitle, row.Description);
        jobTitlePage.assertListed(boundaryTitle);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-022' }
    );

    cy.eachExcelRow(
      'job-titles.xlsx',
      'InvalidTitles',
      (row) => {
        // BoundaryTitle column holds the exactly-101-char title (uses <timestamp> for uniqueness).
        const boundaryTitle = row.BoundaryTitle;
        // Not added to createdTitles: validation failure means no record was created.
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
