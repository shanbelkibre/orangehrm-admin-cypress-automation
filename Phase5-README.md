# Phase 5 – Data-Driven Testing (Excel + SheetJS + Cypress Node tasks)

Project 2 – OrangeHRM Administrative Module Automation · Debre Berhan University

## 1. What this phase delivers

| Item | Where | Purpose |
|---|---|---|
| 6 Excel data workbooks | `test-data/*.xlsx` | The test inputs and expected results the scripts read (45 data rows, 42 test cases). |
| SheetJS reader (Node) | `cypress/support/excel-reader.js` | Opens a workbook, reads one worksheet, replaces placeholders, returns rows. |
| Cypress Node tasks | `cypress.config.js` | `readExcel` and `listExcelSheets`, so specs can call the reader with `cy.task()`. |
| Cypress commands | `cypress/support/data-driven.js` | `cy.loadExcel()` and `cy.eachExcelRow()` wrap the tasks for easy use. |
| Pipeline spec | `cypress/e2e/data-driven/excel-pipeline.cy.js` | Proves Excel -> SheetJS -> task -> spec works (does not open OrangeHRM). |
| Verification script | `scripts/verify-data.js` | Checks every workbook without starting Cypress. |

**Is the earlier Test-Cases.xlsx the Phase 5 file?** No. The *Test Data* sheet in `Test-Cases.xlsx` only *describes* the datasets (DS-USR-01 and so on). The `.xlsx` files in `test-data/` are the real data files that Cypress reads. Each row carries the `TestCaseID` it belongs to, and its Notes column names the `DS-` dataset from that sheet.

## 2. Why a Node task is needed

Cypress specs run **inside the browser**. SheetJS reads files from disk, so it must run in **Node**. A Cypress *task* is the bridge:

```
Spec (browser)                         Node (Cypress config)                 Disk
cy.task('readExcel', {file, sheet})  ->  readSheet()  --SheetJS-->  test-data/users.xlsx
rows (plain objects)                 <-  rows with <timestamp> and {{ENV}} already replaced
```

## 3. Setup

1. Install Node.js (use the same version on every member's computer) and open a terminal in this folder.
2. `npm install`. This installs Cypress and SheetJS (`xlsx`).
   - The Test Plan marks the SheetJS install method as *To be verified*. The code works with the npm package `xlsx@0.18.5` (used here) and with newer SheetJS builds. SheetJS publishes newer releases from its own site, so check `docs.sheetjs.com` for the current install command and version before the final submission.
3. Copy `cypress.env.example.json` to `cypress.env.json` and replace every `REPLACE_ME`. This file is in `.gitignore`; never commit it and never type real passwords into the workbooks.
4. `npm run data:verify` checks the workbooks (no Cypress needed).
5. `npm run cy:run:pipeline` runs the pipeline spec in Cypress.

## 4. Workbook layout

One workbook per area; one worksheet per group of tests (names match Test Plan Table 13).

| Workbook | Worksheets | Key columns |
|---|---|---|
| `users.xlsx` | ValidUsers, InvalidUsers, DuplicateUsers, SearchData | Role, EmployeeName, Username, Status, Password, ConfirmPassword (DuplicateUsers adds DuplicateVariant; SearchData uses SearchUsername, FilterRole, FilterStatus, CreateSetupUser, ExpectedRecords) |
| `job-titles.xlsx` | ValidTitles, InvalidTitles | JobTitle, Description, EditedTitle, Scenario |
| `pay-grades.xlsx` | ValidGrades, SalaryBoundaries, InvalidSalaries | PayGradeName, EditedName, Currency, MinSalary, MaxSalary |
| `employment-status.xlsx` | Statuses | Scenario, StatusName, EditedName |
| `job-categories.xlsx` | Categories | Scenario, CategoryName, EditedName |
| `work-shifts.xlsx` | ValidShifts, InvalidShifts | ShiftName, FromTime, ToTime, EditedFrom, EditedTo, AssignedEmployee, Scenario |

Every worksheet also has `TestCaseID` (for example `TC-ADM-018`), `ExpectedResult` and `Notes`.

Rules for editing the data:
- **Row 1 is the header.** Do not rename columns; the specs use these names.
- **Keep every cell as Text.** The cells are pre-formatted as text so values such as `09:00`, `-500` and `99999999999999` come back exactly as typed.
- **Placeholders.** `<timestamp>` becomes `yyyyMMddHHmmss` plus the Excel row number (unique per row and per run). `{{NAME}}` is replaced from `cypress.env.json` or an environment variable (for example `{{VALID_TEST_PASSWORD}}`).
- **A missing placeholder stops the test** with a message that names it, instead of typing the literal text into the application.
- **Add a test by adding a row.** Use a valid `TestCaseID` from `Test-Cases.xlsx`.

## 5. Using the data in a spec

Specs cannot create one `it()` per row from a `cy.task()` call, because Cypress registers tests before any task finishes. Instead, loop over the rows inside a test (the Test Plan allows "one test or one iteration per row"). `cy.eachExcelRow()` does this and logs each row's `TestCaseID` and Excel row number.

```js
// cypress/e2e/job-management/job-titles.cy.js  (pattern; JobTitlesPage comes from your page objects)
import JobTitlesPage from '../../pages/JobTitlesPage';

describe('Job Titles – data driven', () => {
  const page = new JobTitlesPage();

  it('TC-ADM-018: creates a job title from each valid row', () => {
    cy.eachExcelRow('job-titles.xlsx', 'ValidTitles', (row) => {
      page.open();
      page.add(row.JobTitle, row.Description);
      page.assertListed(row.JobTitle);
    }, { filter: (r) => r.TestCaseID === 'TC-ADM-018' });
  });

  it('TC-ADM-019: rejects an empty title', () => {
    cy.eachExcelRow('job-titles.xlsx', 'InvalidTitles', (row) => {
      page.open();
      page.add(row.JobTitle, row.Description);
      page.assertRequiredMessage();
    }, { filter: (r) => r.Scenario === 'Empty' });
  });
});
```

`Scenario` and `DuplicateVariant` columns tell the spec what to do. For example `DuplicateExact` means: create the record first, then submit the same name again. `UpperCase` and `Spaces` variants are produced by the spec from the same base name.

## 6. Task reference

| Task | Arguments | Returns |
|---|---|---|
| `readExcel` | `file`, `sheet`, optional `requiredColumns` (array), optional `strict` (default `true`) | Array of row objects, each with `_row` (Excel row) and `_sheet` |
| `listExcelSheets` | `file` | Array of worksheet names |

Helpful errors: unknown workbook or worksheet (lists what exists), missing column, unresolved placeholder, and file names that try to leave `test-data/`.

## 7. What is not covered yet

- **Boundary-length rows** (TC-ADM-008 username/password length, TC-ADM-009, TC-ADM-022 job title length) are not in the workbooks, because the real limits are *To be verified*. Add rows after exploratory testing confirms the limits.
- **Rows for manual cases** (TC-ADM-006, 023, 032, 037, 042, 050) are kept for the tester and are marked "Manual case" in Notes.
- Automated cases that use shared or fixed data (for example TC-ADM-013, 014, 016, 017, 051, 052, 053, 055) have no row of their own; they reuse a `ValidUsers` row or fixed values in the spec.
- Page objects, login commands and the actual specs belong to the POM phase and are not part of this package.
- The Node reader and verification script were run and tested here. The Cypress run (`npm run cy:run:pipeline`) has not been run, because the Cypress application is installed on your machine, not in this environment.

## 8. Troubleshooting

| Message | Cause and fix |
|---|---|
| `unresolved placeholder(s)` | A `{{NAME}}` has no value. Add it to `cypress.env.json`. |
| `worksheet "X" not found` | Sheet name typo; the message lists the real names. |
| `missing column(s)` | A header was renamed or deleted in row 1. |
| `Cannot find module 'xlsx'` | Run `npm install`. |
| Values such as `09:00` look like dates | The cell was re-formatted. Set the column back to Text. |
