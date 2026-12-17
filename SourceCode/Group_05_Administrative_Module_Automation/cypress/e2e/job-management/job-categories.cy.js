const JobCategoryPage = require('../../pages/JobCategoryPage');

describe('Job Management - Job Categories', () => {
  const jobCategoryPage = new JobCategoryPage();

  let createdCategories = [];

  beforeEach(() => {
    createdCategories = [];
    cy.loginAsAdmin();
  });

  afterEach(() => {
    createdCategories.forEach((name) => {
      jobCategoryPage.deleteCategoryIfExists(name);
    });
  });

  // REQ-ADM-011
  it('TC-ADM-038: creates a job category with a valid name', () => {
    cy.eachExcelRow(
      'job-categories.xlsx',
      'Categories',
      (row) => {
        createdCategories.push(row.CategoryName);
        jobCategoryPage.visit();
        jobCategoryPage.createCategory(row.CategoryName);
        jobCategoryPage.assertListed(row.CategoryName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-038' && r.Scenario === 'Valid' }
    );
  });

  // REQ-ADM-011
  it('TC-ADM-039: rejects an empty job category name', () => {
    cy.eachExcelRow(
      'job-categories.xlsx',
      'Categories',
      (row) => {
        jobCategoryPage.visit();
        jobCategoryPage.clickAdd();
        jobCategoryPage.fillName(row.CategoryName);
        jobCategoryPage.clickSave();
        // verified on 2026-12-09: shows "Required" beneath Name
        jobCategoryPage.assertFieldError('Required');
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-039' && r.Scenario === 'Empty' }
    );
  });

  // REQ-ADM-011
  it('TC-ADM-040: rejects a duplicate job category name', () => {
    cy.eachExcelRow(
      'job-categories.xlsx',
      'Categories',
      (row) => {
        createdCategories.push(row.CategoryName);
        jobCategoryPage.visit();
        jobCategoryPage.createCategory(row.CategoryName);
        jobCategoryPage.clickAdd();
        jobCategoryPage.fillName(row.CategoryName);
        jobCategoryPage.clickSave();
        // verified on 2026-12-09: duplicate job category shows "Already exists"
        jobCategoryPage.assertFieldError('Already exists');
        jobCategoryPage.clickCancel();
        jobCategoryPage.assertSingleOccurrence(row.CategoryName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-040' && r.Scenario === 'DuplicateExact' }
    );
  });

  // REQ-ADM-011
  it('TC-ADM-041: edits a job category and verifies persistence after reload', () => {
    cy.eachExcelRow(
      'job-categories.xlsx',
      'Categories',
      (row) => {
        // After editing, the original name is gone and the edited name exists.
        createdCategories.push(row.EditedName);
        jobCategoryPage.visit();
        jobCategoryPage.createCategory(row.CategoryName);
        jobCategoryPage.editCategory(row.CategoryName, row.EditedName);
        cy.reload();
        jobCategoryPage.visit();
        jobCategoryPage.assertListed(row.EditedName);
        jobCategoryPage.assertNotListed(row.CategoryName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-041' && r.Scenario === 'Edit' }
    );
  });

  // TC-ADM-042 (REQ-ADM-011): Planned – Manual (special characters in name; do not automate).
});
