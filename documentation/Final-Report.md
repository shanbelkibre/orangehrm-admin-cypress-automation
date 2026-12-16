# Final Project Report — OrangeHRM Administrative Module Automation Testing

- **Institution:** Debre Berhan University — Department of Software Engineering
- **Course:** Software Quality Assurance and Software Testing
- **Project:** Project 2 — Administrative Module Automation Testing (`OrangeHRM OS 5.9.1`)
- **Instructor:** Erku K.
- **Submission Date:** 16 December 2026
- **Team Members:**
  - Kalkidan Behailu (`1601272`) — Member 1 (User Management)
  - Belete Dereje (`1601435`) — Member 2 (Job Management)
  - Shambel Kibre (`1601605`) — Member 3 (Framework, POM & Excel Integration)
  - Samuel Abera (`1601589`) — Member 4 (Cypress Cloud, Reporting, Documentation & GitHub)
- **Tech Stack:** Cypress `13.17.0`, JavaScript, Page Object Model (POM), SheetJS (`xlsx@0.18.5`), Cypress Cloud (`kb1aa3`), Docker (`mysql:8.0` + `orangehrm/orangehrm:latest`), Git & GitHub

---

## Chapter 1: Introduction

Human Resource Management (HRM) systems rely on accurate administrative configuration (users, roles, job titles, pay grades, employment statuses, job categories, and work shifts). Manual regression testing of these forms is repetitive and error-prone, while testing only on a shared public demo risks external resets. This project delivers an Excel-driven Cypress regression framework following the Page Object Model (POM), backed by Cypress Cloud reporting and an isolated Docker option.

**In Scope:** Login/Logout, User Management, Job Titles, Pay Grades, Employment Status, Job Categories, Work Shifts, and Admin vs. ESS Access Control.
**Out of Scope:** Non-Admin modules (`PIM` beyond prerequisite employee selection, `Leave`, `Time`, `Recruitment`, `Performance`), load/performance testing, and OrangeHRM source modification.

---

## Chapter 2: Requirement Analysis

Fourteen functional requirements (`FR-01`–`FR-14`) and six non-functional requirements (`NFR-01`–`NFR-06`) were derived from the assignment scope and verified against `OrangeHRM OS 5.9.1` (see `documentation/Test-Plan.docx`, Section 6):

- **User Management (`FR-01`–`FR-06`):** Create, validate required/boundary fields, reject duplicate usernames, search/filter/reset, enable/disable accounts, and delete users.
- **Job Management (`FR-07`–`FR-13`):** CRUD, required/duplicate checks, and boundaries for Job Titles, Pay Grades (currencies & min/max salaries), Employment Status, Job Categories, and Work Shifts (time ranges & employee assignment).
- **Access Control (`FR-14`):** Full Admin access vs. restricted ESS and unauthenticated access.
- **Non-Functional (`NFR-01`–`NFR-06`):** Reliability, clear validation feedback, POM maintainability, access security, test isolation (`<timestamp>` + cleanup), and execution efficiency.

---

## Chapter 3: Testing Methodology

- **Strategy:** Exploratory UI/API verification on `OrangeHRM OS 5.9.1` first, followed by automated regression in Cypress (`13.17.0`, Electron `118`) and manual verification for non-automated edge cases.
- **Techniques Applied:**
  - **Equivalence Partitioning:** Valid vs. invalid inputs across all Admin forms (`TC-ADM-001`, `019`, `031`).
  - **Boundary Value Analysis:** Password length (`7/8/9`), username length (`4/5/40/41`), job title length (`100/101`), salary (`Max == Min`, `Min - 1`, `Min + 1`), and 1-minute shift (`TC-ADM-008`, `009`, `022`, `028`–`030`, `047`).
  - **Decision Table Testing:** Multi-field user creation & combined search filters (`TC-ADM-003`, `007`, `012`).
  - **State Transition Testing:** Account `Enabled` → `Disabled` → `Enabled` and reload persistence (`TC-ADM-013`–`015`, `021`).
  - **Risk-Based Testing:** Prioritized Admin vs. ESS access control, duplicate prevention, and salary range enforcement (`TC-ADM-005`, `051`–`055`).
- **Environments:** Public demo (`https://opensource-demo.orangehrmlive.com`) and isolated local Docker (`docker-compose.yml`, `OrangeHRM OS 5.9.1` + `MySQL 8.0`).

---

## Chapter 4: Test Design and Traceability

- **`documentation/Test-Cases.xlsx`:** `55` designed test cases (`TC-ADM-001`–`TC-ADM-055`, exceeding the `45` minimum) with all required STLC fields (`49` Automated, `6` Manual).
- **`test-data/*.xlsx`:** `6` separate Excel datasets (`users.xlsx`, `job-titles.xlsx`, `pay-grades.xlsx`, `employment-status.xlsx`, `job-categories.xlsx`, `work-shifts.xlsx`) totaling `54` verified data rows.
- **`documentation/RTM.xlsx`:** `100%` requirement traceability mapping `FR-01`–`FR-14` to test cases and Cypress specs.

---

## Chapter 5: Framework Implementation

The framework separates data, browser actions, and assertions across four layers:

1. **External Excel Data (`test-data/*.xlsx`):** Uses `<timestamp>` for unique records and `{{ENV_VAR}}` for secrets.
2. **Node-Side Excel Reader (`cypress/support/excel-reader.js` + `cypress.config.js`):** Registers `readExcel` and `listExcelSheets` Cypress tasks using SheetJS (`xlsx@0.18.5`).
3. **Custom Commands & Hooks (`cypress/support/`):** `cy.loginAsAdmin()` (with `cy.session()`), `cy.eachExcelRow()` (`{ log: false }` so passwords stay hidden), and `before`/`after` isolation.
4. **Page Objects (`cypress/pages/*.js`) & Specs (`cypress/e2e/**/*.cy.js`):** `8` Page Objects and `12` spec files using `cy.intercept()` synchronization (no fixed `cy.wait(ms)`).

---

## Chapter 6: Execution Results, Metrics, and Defect Analysis

### 6.1 Execution Summary

- **Cypress Cloud Run #1 (`kb1aa3`, `2026-12-09`):** `12` specs, `68` `it` blocks (`65` passed, `0` failed, `3` pending, `27:56` duration) against `https://opensource-demo.orangehrmlive.com` (`evidence/cypress-cloud/README.md`).
- **Local Verification (`2026-12-10`):** Completed the remaining boundary & access tests (`TC-ADM-008`, `009`, `015`, `022`, `054`), bringing automated coverage to `49 / 55` (`0` pending in code).
- **Workbook Validation (`npm run data:verify:cases`):** `55` test cases, `54` data rows across `6` workbooks — `All workbooks passed`.

### 6.2 Testing Metrics

| Metric                       |                    Value | Target                                  |
| ---------------------------- | -----------------------: | --------------------------------------- |
| Designed Test Cases          |                   `55` | `>= 45`                               |
| Automated Test Cases         | `49 / 55` (`89.09%`) | `>= 35`                               |
| Manual Test Cases (Not Run)  |  `6 / 55` (`10.91%`) | `TC-ADM-006, 023, 032, 037, 042, 050` |
| Requirement Coverage         |   `14 / 14` (`100%`) | `FR-01`–`FR-14`                    |
| Executed Automated Pass Rate |   `49 / 49` (`100%`) | `0` failing                           |

### 6.3 Genuine Defects Logged (`documentation/Defect-Report.xlsx`)

1. **`DEF-001` (Medium) — Password Min-Length vs. Strength Policy Contradiction (`TC-ADM-008`):** `OrangeHRM OS 5.9.1` configures `min_password_length = 8` with `strong` policy (Zxcvbn `score >= 3`), which requires `guesses >= 100,000,005`. Eight-character passwords cap below this threshold (`score = 2`), making the effective minimum `9` characters.
2. **`DEF-002` (Low) — Unhandled HTTP 422 Promise Rejection on Oversized Username (`TC-ADM-009`):** Entering `41` characters in Add User displays `"Should not exceed 40 characters"`, but `SaveSystemUser.vue` still sends `GET /api/v2/admin/validation/user-name` without catching the `HTTP 422` response.

---

## Chapter 7: Quality Evaluation — Limitations and Recommendations

### 7.1 Limitations

- **Shared Public Demo:** Periodic resets and external user edits make local Docker (`documentation/SetupDocker.md`) more reliable for destructive/multi-role tests.
- **Manual Cases:** The `6` manual edge cases (`TC-ADM-006`, `023`, `032`, `037`, `042`, `050`) remain `Not Run`.
- **Cypress Cloud Sync:** Run `#1` (`kb1aa3`) was recorded prior to the `5` boundary/access additions; a fresh Cloud run updates Cloud to `0` pending.

### 7.2 Recommendations

- **OrangeHRM (`OS 5.9.1`):** Skip the `/api/v2/admin/validation/user-name` call when client-side length validation fails (`DEF-002`) and align `min_password_length` with the Zxcvbn strength threshold (`DEF-001`).
- **Automation Suite:** Keep `trashAssetsBeforeRuns=false` when running locally with tracked videos, or move final videos into `evidence/cypress-cloud/`.

---

## Chapter 8: Conclusion

This project delivered a complete, data-driven Cypress regression framework for the OrangeHRM Administrative Module (`OS 5.9.1`) following the full STLC: `55` designed test cases, `49` automated cases across `12` specs and `8` Page Objects, `100%` requirement traceability (`FR-01`–`FR-14`), `6` external Excel datasets, Cypress Cloud reporting (`kb1aa3`), local Docker reproducibility, and `2` genuine defects (`DEF-001`, `DEF-002`).

---

## Appendices

### Appendix A: Quick Run Commands

```powershell
npm run data:verify:cases
npm run cy:run:pipeline
npx cypress run --config trashAssetsBeforeRuns=false
```

### Appendix B: Repository Artifacts

- [Test-Plan.docx](Test-Plan.docx) — Software Test Plan
- [Test-Cases.xlsx](Test-Cases.xlsx) — `55` test cases & summary
- [RTM.xlsx](RTM.xlsx) — Requirement Traceability Matrix (`FR-01`–`FR-14`)
- [Defect-Report.xlsx](Defect-Report.xlsx) — Genuine defects (`DEF-001`, `DEF-002`)
- [Cypress-Cloud-Execution.md](Cypress-Cloud-Execution.md) & [evidence/cypress-cloud/README.md](../evidence/cypress-cloud/README.md) — Cloud setup & evidence
