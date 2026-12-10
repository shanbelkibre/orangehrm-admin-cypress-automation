# Final Project Report — OrangeHRM Administrative Module Automation Testing

**Institution:** Debre Berhan University — Department of Software Engineering  
**Course:** Software Quality Assurance and Software Testing  
**Project:** Project 2 — Administrative Module Automation Testing  
**Application Under Test:** OrangeHRM Open Source (`OrangeHRM OS 5.9.1`)  
**Tech Stack:** Cypress `13.17.0`, JavaScript, Page Object Model (POM), Excel + SheetJS (`xlsx@0.18.5`), Cypress Cloud (`kb1aa3`), Docker (`mysql:8.0` + `orangehrm/orangehrm:latest`), Git & GitHub  

---

## Chapter 1: Introduction

### 1.1 Background
Human Resource Management (HRM) applications manage foundational organizational configuration data—user accounts, roles, job titles, salary structures, employment statuses, job categories, and work shifts. Because downstream modules (such as PIM, Leave, Time, and Payroll) depend directly on these administrative records, defects or invalid inputs in the Administrative Module propagate across the entire system.

OrangeHRM Open Source provides a web-based Administrative Module whose repetitive CRUD workflows, boundary validations, duplicate checks, and role-based access controls make it well suited for automated regression testing. This report documents the planning, test design, data-driven Cypress framework implementation, execution, defect findings, and quality evaluation carried out for Project 2.

### 1.2 Problem Statement
Manual regression testing of administrative forms—across positive submissions, mandatory-field validation, duplicate detection, numeric salary boundaries, schedule validation, and Admin vs. Employee (ESS) access control—is time-consuming and error-prone. Furthermore, testing directly against a shared public demo instance (`opensource-demo.orangehrmlive.com`) exposes tests to external data changes and periodic resets.

To address this, the project builds a maintainable, Excel-driven Cypress regression framework following the Page Object Model (POM), paired with centralized Cypress Cloud reporting and reproducible local Docker execution.

### 1.3 Objectives
Consistent with `documentation/Test-Plan.docx` (Section 2.2), the testing objectives are:

| ID | Objective | Area |
| --- | --- | --- |
| `OBJ-01` | Verify administrators can create, search, edit, enable, disable, and delete user accounts. | User Management |
| `OBJ-02` | Verify mandatory-field, format, length, and duplicate-record validation messages for users. | User Management |
| `OBJ-03` | Verify Admin and ESS role-based access restrictions (menu visibility and direct URL access). | Access Control |
| `OBJ-04` | Verify creation, editing, required-field, boundary, and duplicate validation for job titles. | Job Titles |
| `OBJ-05` | Verify pay grade creation, editing, currencies, and minimum/maximum salary boundaries. | Pay Grades |
| `OBJ-06` | Verify employment status creation, editing, required-name, and duplicate validation. | Employment Status |
| `OBJ-07` | Verify job category creation, editing, required-name, and duplicate validation. | Job Categories |
| `OBJ-08` | Verify work shift creation, editing, time-range validation, and employee assignment. | Work Shifts |
| `OBJ-09` | Build a data-driven Cypress framework using POM and external Excel workbooks via SheetJS. | Framework |
| `OBJ-10` | Record runs in Cypress Cloud and document genuine defects, limitations, and improvements. | Reporting & Defects |

### 1.4 Scope

#### In-Scope Modules & Workflows
Testing follows the workflow **Login → Admin (User Management & Job Management) → Logout** across seven functional areas:

1. **Authentication (supporting):** Admin/ESS login, invalid login error handling, and logout.
2. **User Management (`Admin > User Management > Users`):** Create ESS/Admin users, search/filter/reset, edit status (Enable/Disable), delete with confirmation, mandatory fields, duplicates, and length boundaries.
3. **Job Titles (`Admin > Job > Job Titles`):** Create, edit, reload persistence, required field, duplicate check, and length boundary.
4. **Pay Grades (`Admin > Job > Pay Grades`):** Create, edit, currency assignment, numeric salary validation, and min/max salary boundary rules.
5. **Employment Status (`Admin > Job > Employment Status`):** Create, edit, reload persistence, required field, and duplicate validation.
6. **Job Categories (`Admin > Job > Job Categories`):** Create, edit, reload persistence, required field, and duplicate validation.
7. **Work Shifts (`Admin > Job > Work Shifts`):** Create, edit, valid/invalid start & end times, one-minute boundary, and employee assignment.
8. **Access Control:** Admin full access vs. ESS hidden Admin menu, direct URL restrictions, and unauthenticated redirect to login.

#### Out-of-Scope Activities
- Non-Admin modules (`PIM` beyond prerequisite test employee setup, `Leave`, `Time`, `Recruitment`, `Performance`, `Directory`, `Claim`, `Buzz`).
- Other Admin sections (`Organization`, `Qualifications`, `Nationalities`, `Corporate Branding`, `Configuration`).
- Load, stress, performance benchmarking, penetration testing, mobile/cross-browser matrix testing, and source-code modification of OrangeHRM.

---

## Chapter 2: Requirement Analysis

Because OrangeHRM does not ship a formal SRS for this coursework, testable functional and non-functional requirements were derived from the assignment scope and verified against the application UI (`Test-Plan.docx`, Section 6).

### 2.1 Derived Functional Requirements (`FR-01` – `FR-14`)

| ID | Area | Requirement Summary |
| --- | --- | --- |
| `FR-01` | User Management | An administrator shall be able to create a user account by supplying user role, employee, username, status, and password. |
| `FR-02` | User Management | The system shall reject user submissions with empty mandatory fields, mismatched passwords, or invalid length boundaries and display validation messages. |
| `FR-03` | User Management | The system shall prevent creating two user accounts with the same username. |
| `FR-04` | User Management | An administrator shall be able to search users by username, role, and status and obtain matching results (or an empty-state indicator). |
| `FR-05` | User Management | An administrator shall be able to edit a user account and toggle its status between `Enabled` and `Disabled` (enforced at login). |
| `FR-06` | User Management | An administrator shall be able to delete a selected user account after confirmation. |
| `FR-07` | Job Titles | An administrator shall be able to create and edit job titles; the title name shall be mandatory, length-bounded, and unique. |
| `FR-08` | Pay Grades | An administrator shall be able to create and edit pay grades; the pay grade name shall be mandatory. |
| `FR-09` | Pay Grades | An administrator shall be able to assign a currency with minimum and maximum salaries; non-numeric, negative, and invalid ranges (`max <= min`) shall be rejected. |
| `FR-10` | Employment Status | An administrator shall be able to create and edit employment statuses; the name shall be mandatory and duplicates rejected. |
| `FR-11` | Job Categories | An administrator shall be able to create and edit job categories; the name shall be mandatory and duplicates rejected. |
| `FR-12` | Work Shifts | An administrator shall be able to create and edit work shifts with start and end times; invalid time combinations shall be handled per application rules. |
| `FR-13` | Work Shifts | An administrator shall be able to assign employees to a work shift. |
| `FR-14` | Access Control | Admin functions shall be accessible to `Admin` users and restricted for `ESS` users and unauthenticated sessions. |

### 2.2 Non-Functional Requirements (`NFR-01` – `NFR-06`)

| ID | Quality Attribute | Requirement & Verification Approach |
| --- | --- | --- |
| `NFR-01` | Reliability | Repeated runs of valid operations yield consistent outcomes; flakiness is monitored across runs. |
| `NFR-02` | Usability | Field validation errors and toast notifications are clear and positioned near the target input. |
| `NFR-03` | Maintainability | Page interactions (`cypress/pages/`), test assertions (`cypress/e2e/`), and test inputs (`test-data/*.xlsx`) are cleanly separated via POM. |
| `NFR-04` | Access Control | Restricted Admin menus and direct URLs are blocked for `ESS` and unauthenticated users. |
| `NFR-05` | Test Isolation | Specs avoid fixed `cy.wait(ms)` delays, create unique timestamped data, and delete only records they created. |
| `NFR-06` | Execution Efficiency | Full regression runs and smoke checks complete cleanly and report durations in Cypress Cloud. |

---

## Chapter 3: Testing Methodology

### 3.1 Testing Strategy
The team applied a two-stage strategy combining **manual exploratory testing** and **automated Cypress regression testing**:

1. **Exploratory & Manual Verification:** Every Admin form, validation rule, toast message, and role restriction was first observed directly on the live OrangeHRM UI (`5.9.1`). Rules initially marked *"To be verified"* were never guessed—expected assertions were written only after observing real behavior.
2. **Automated Regression & Smoke Suite:** Repeatable positive, negative, boundary, and access-control workflows were automated in Cypress using the Page Object Model (POM) and external Excel datasets, alongside a `@smoke` end-to-end lifecycle test (`TC-ADM-017`).

### 3.2 Testing Techniques Applied
All five formal testing techniques specified in `Test-Plan.docx` (Section 8) were applied directly in `documentation/Test-Cases.xlsx` and `test-data/*.xlsx`:

| Technique | Application in Project | Example Test Cases |
| --- | --- | --- |
| **Equivalence Partitioning (EP)** | Partitioned inputs into valid classes (`ESS` / `Admin` roles, valid names/times) and invalid classes (empty required fields, non-numeric or negative salaries). | `TC-ADM-001`, `TC-ADM-002`, `TC-ADM-019`, `TC-ADM-031` |
| **Boundary Value Analysis (BVA)** | Tested exact field limits and `limit ± 1` values: password length (`7`, `8`, `9`), username length (`4`, `5`, `40`, `41`), job title length (`100`, `101`), salary boundaries (`Max == Min`, `Min - 1`, `Min + 1`), and shift times (`equal`, `1 minute`). | `TC-ADM-008`, `TC-ADM-009`, `TC-ADM-022`, `TC-ADM-028`–`030`, `TC-ADM-046`–`047` |
| **Decision Table Testing** | Tested multi-field input combinations on user creation (e.g., valid fields + mismatched password) and combined User Role + Status + Username search filters. | `TC-ADM-003`, `TC-ADM-004`, `TC-ADM-007`, `TC-ADM-012` |
| **State Transition Testing** | Verified account status transitions (`Enabled` → `Disabled` → login blocked → `Enabled`) and CRUD persistence across browser reloads. | `TC-ADM-013`–`015`, `TC-ADM-017`, `TC-ADM-021`, `TC-ADM-026`, `TC-ADM-036`, `TC-ADM-041`, `TC-ADM-048` |
| **Risk-Based Testing** | Prioritized high-risk security and integrity areas (Admin vs. ESS access restrictions, duplicate rejection, salary range enforcement) first. | `TC-ADM-005`, `TC-ADM-028`–`029`, `TC-ADM-051`–`055` |

### 3.3 Test Environment

| Component | Details |
| --- | --- |
| **Public Demo Target** | `https://opensource-demo.orangehrmlive.com` (used for Phase 7 Cypress Cloud Run `#1`) |
| **Local Docker Target** | `docker-compose.yml` running `orangehrm/orangehrm:latest` (`OrangeHRM OS 5.9.1`) + `mysql:8.0` on isolated local port (`8080` default / `8081` local override) |
| **Automation Framework** | Cypress `13.17.0` (JavaScript, Electron `118` headless browser) |
| **Excel Integration** | SheetJS (`xlsx@0.18.5`) invoked via Cypress Node tasks (`readExcel`, `listExcelSheets`) |
| **Runtime & OS** | Windows 11 / Windows 10 (`Node.js v24.13.0` on Cloud Run `#1`; `Node.js v26.10.0` on local Docker verification) |
| **Reporting & SCM** | Cypress Cloud (`projectId: kb1aa3`) and Git/GitHub (`main`, `Development`, feature branches) |

---

## Chapter 4: Test Design, Data, and Traceability

### 4.1 Test Case Design (`documentation/Test-Cases.xlsx`)
A total of **55 test cases** (`TC-ADM-001` to `TC-ADM-055`) were designed across all 7 in-scope areas—exceeding the assignment minimum of 45 designed cases:

- **Planned Automated:** `47` cases (including `TC-ADM-008`, `TC-ADM-009`, and `TC-ADM-022`, which were completed on `feature/Belet-Dereje`).
- **Planned Manual:** `8` exploratory/edge cases (`TC-ADM-006`, `TC-ADM-015`, `TC-ADM-023`, `TC-ADM-032`, `TC-ADM-037`, `TC-ADM-042`, `TC-ADM-050`, `TC-ADM-054`).

### 4.2 External Excel Test Data (`test-data/*.xlsx`)
Six separate Excel workbooks supply external inputs without hard-coding business data in specs. Every workbook is validated before execution by `npm run data:verify:cases` (`scripts/verify-data.js`):

| Workbook | Worksheets | Verified Rows | Key Scenarios Covered |
| --- | --- | ---: | --- |
| `test-data/users.xlsx` | `ValidUsers`, `InvalidUsers`, `DuplicateUsers`, `SearchData` | 17 | ESS/Admin creation, empty/mismatch validation, password (`7`/`8`/`9`) & username (`4`/`5`/`40`/`41`) boundaries, duplicates, search filters |
| `test-data/job-titles.xlsx` | `ValidTitles`, `InvalidTitles` | 8 | Valid create/edit, empty & duplicate checks, max-length boundary (`100`/`101`), manual case-variant/space rows |
| `test-data/pay-grades.xlsx` | `ValidGrades`, `SalaryBoundaries`, `InvalidSalaries` | 11 | Grade create/edit, currency assignment, `Max == Min`, `Min - 1`, `Min + 1`, non-numeric/negative salaries |
| `test-data/employment-status.xlsx` | `Statuses` | 5 | Valid create/edit, empty name, exact duplicate, manual case-variant row |
| `test-data/job-categories.xlsx` | `Categories` | 5 | Valid create/edit, empty name, exact duplicate, manual special-char row |
| `test-data/work-shifts.xlsx` | `ValidShifts`, `InvalidShifts` | 8 | Valid/1-minute shifts, edit, employee assignment, empty name, `to <= from`, manual duplicate row |
| **Total** | **13 worksheets** | **54** | **45 distinct `TC-ADM-*` IDs referenced (`All workbooks passed`)** |

All workbook cells are formatted as Text so values such as `09:00` and `-500` are preserved verbatim. `<timestamp>` placeholders resolve uniquely per row (`yyyyMMddHHmmss` + Excel row number), and `{{NAME}}` tokens resolve from git-ignored `cypress.env.json`.

### 4.3 Requirement Traceability Matrix (`documentation/RTM.xlsx`)
Every derived functional requirement (`FR-01`–`FR-14`) maps directly to its test cases and automation spec(s), giving **100% requirement coverage** (`14/14`):

| Req ID | Area | Linked Test Cases | Automated / Manual Split | Primary Spec File(s) |
| --- | --- | --- | --- | --- |
| `FR-01` | User Management | `TC-ADM-001`, `002` | 2 Automated | `user-management/create-user.cy.js` |
| `FR-02` | User Management | `TC-ADM-003`, `004`, `007`, `008`, `009` | 5 Automated | `user-management/create-user.cy.js` |
| `FR-03` | User Management | `TC-ADM-005`, `006` | 1 Automated, 1 Manual | `user-management/create-user.cy.js` |
| `FR-04` | User Management | `TC-ADM-010`, `011`, `012` | 3 Automated | `user-management/search-user.cy.js` |
| `FR-05` | User Management | `TC-ADM-013`, `014`, `015` | 2 Automated, 1 Manual | `user-management/edit-user.cy.js` |
| `FR-06` | User Management | `TC-ADM-016`, `017` | 2 Automated | `user-management/delete-user.cy.js` |
| `FR-07` | Job Titles | `TC-ADM-018`–`023` | 5 Automated, 1 Manual | `job-management/job-titles.cy.js` |
| `FR-08` | Pay Grades | `TC-ADM-024`, `025`, `026` | 3 Automated | `job-management/pay-grades.cy.js` |
| `FR-09` | Pay Grades | `TC-ADM-027`–`032` | 5 Automated, 1 Manual | `job-management/pay-grades.cy.js` |
| `FR-10` | Employment Status | `TC-ADM-033`–`037` | 4 Automated, 1 Manual | `job-management/employment-status.cy.js` |
| `FR-11` | Job Categories | `TC-ADM-038`–`042` | 4 Automated, 1 Manual | `job-management/job-categories.cy.js` |
| `FR-12` | Work Shifts | `TC-ADM-043`–`048`, `050` | 6 Automated, 1 Manual | `job-management/work-shifts.cy.js` |
| `FR-13` | Work Shifts | `TC-ADM-049` | 1 Automated | `job-management/work-shifts.cy.js` |
| `FR-14` | Access Control | `TC-ADM-051`–`055` | 4 Automated, 1 Manual | `access-control/access-control.cy.js` |
| **Total** | **14 Requirements** | **55 Test Cases** | **47 Automated, 8 Manual** | **12 Spec Files (incl. auth & pipeline)** |

---

## Chapter 5: Framework Implementation

### 5.1 Layered Architecture
The automation framework separates **test data**, **Node-side Excel parsing**, **Page Object Model (POM) UI wrappers**, and **test assertions** across four layers:

1. **External Excel Data (`test-data/*.xlsx`):** Six workbooks store test inputs, boundary rows, expected results, and `<timestamp>` / `{{ENV_VAR}}` tokens.
2. **Node Task & SheetJS Layer (`cypress/support/excel-reader.js` + `cypress.config.js`):** Because Cypress specs execute inside the browser and cannot read local files directly, `cypress.config.js` registers two Node tasks (`readExcel` and `listExcelSheets`) powered by `xlsx@0.18.5`. `readSheet()` resolves placeholders, validates required columns, and returns row objects with `_row` and `_sheet` metadata.
3. **Custom Commands & Hooks (`cypress/support/commands.js`, `data-driven.js`, `e2e.js`):**
   - `cy.loginAsAdmin()` caches authenticated Admin sessions via `cy.session()` and validates session health against `/web/index.php/api/v2/admin/users?limit=1`.
   - `cy.loadExcel(file, sheet, options)` and `cy.eachExcelRow(file, sheet, callback, { filter })` invoke `cy.task('readExcel', ...)` with `{ log: false }` so resolved passwords never leak into Cypress command logs.
   - `before`, `beforeEach`, and `after` hooks manage login/logout isolation (`access-control.cy.js` uses `before`/`after` to provision and clean up the dedicated `ESS` test user only if it created it).
4. **Page Object Model (`cypress/pages/*.js`) & Specs (`cypress/e2e/**/*.cy.js`):**
   - All selectors and UI interactions live inside eight Page Objects: `LoginPage`, `AdminPage`, `UserPage`, `JobTitlePage`, `PayGradePage`, `EmploymentStatusPage`, `JobCategoryPage`, and `WorkShiftPage`.
   - Twelve spec files under `cypress/e2e/` (`auth/`, `user-management/`, `job-management/`, `access-control/`, `data-driven/`) call page-object methods and assert saved table rows, toast notifications, field validation messages, and HTTP redirects/restrictions.

### 5.2 Key Configuration (`cypress.config.js` & Security)
- **Cypress Cloud & Video Recording:** `projectId: "kb1aa3"` and `video: true` capture run evidence and allow centralized recording via `npx cypress run --record`.
- **Environment Target Switching:** `baseUrl` defaults to `https://opensource-demo.orangehrmlive.com` and can be overridden per run via `CYPRESS_BASE_URL` (e.g., `http://localhost:8081` for the local Docker container) without modifying tracked configuration files.
- **Synchronization Strategy:** Fixed `cy.wait(ms)` sleeps are avoided in favor of Cypress retry-ability and network `cy.intercept()` aliases (`@createUser`, `@updateUser`, `@deleteUser`, `@searchUsers`, `@empSearch`).
- **Credential & Data Isolation:** Sensitive logins (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ESS_USERNAME`, `ESS_PASSWORD`, `VALID_TEST_PASSWORD`, `EXISTING_EMPLOYEE`) are stored exclusively in git-ignored `cypress.env.json` (templated by `cypress.env.example.json`). Tests generate unique `<timestamp>` records and clean up only records they created.

---

## Chapter 6: Execution Results, Metrics, and Defect Analysis

### 6.1 Cypress Cloud Recorded Execution (Run #1 — `2026-12-09`)
The baseline suite was recorded to Cypress Cloud under project `kb1aa3` targeting `https://opensource-demo.orangehrmlive.com` (`evidence/cypress-cloud/README.md`):

- **Specs Executed:** `12`
- **Total Spec Cases (`it` blocks):** `68` (`65` passed, `0` failed, `3` pending, `0` skipped)
- **Cloud Duration:** `27:56` (`14:03` local pre-cloud run)
- **Pending Tests in Run #1:** `TC-ADM-008`, `TC-ADM-009`, `TC-ADM-022` (boundary tests pending demo verification at that time)

### 6.2 Local Docker Verification & Boundary Completion (`2026-12-10`)
On branch `feature/Belet-Dereje` against the local Docker `OrangeHRM OS 5.9.1` instance (`http://localhost:8081`):

- **Workbook Validation (`npm run data:verify:cases`):** `54` data rows across `6` workbooks (`13` worksheets), `45` distinct `TC-ADM-*` IDs — `All workbooks passed`.
- **`auth/login.cy.js`:** `2 passing (8s)`, `0` failing.
- **`user-management/create-user.cy.js`:** Implemented `TC-ADM-008` (passed in `39218ms` in headless run) and `TC-ADM-009` (`4`, `5`, `40`, `41` char boundaries verified via headless run and confirmed in `ohrm_user` MySQL records `len=5` and `len=40` with `deleted=1`).
- **`job-management/job-titles.cy.js`:** Implemented `TC-ADM-022` (`100` / `101` char boundaries); verified in Cypress Electron UI (`5` passing, `0` failing, `00:55`).

### 6.3 Testing Metrics

| Metric | Value | Notes |
| --- | --- | --- |
| **Designed Test Cases** | `55` | `TC-ADM-001`–`TC-ADM-055` (`documentation/Test-Cases.xlsx`; target ≥ 45) |
| **Automated Coverage (Code)** | `47 / 55` (`85.45%`) | All 47 `Planned – Automated` cases implemented after adding `TC-ADM-008`, `009`, `022` (target ≥ 35) |
| **Manual / Exploratory Cases** | `8 / 55` (`14.55%`) | `TC-ADM-006`, `015`, `023`, `032`, `037`, `042`, `050`, `054` (remain `Not Run` in `Test-Cases.xlsx`) |
| **Requirement Coverage** | `14 / 14` (`100%`) | Every `FR-01`–`FR-14` maps to ≥ 1 test case in `RTM.xlsx` |
| **Cloud Run #1 Pass Rate** | `65 / 65` executed (`100%`) | `3` pending (`TC-ADM-008`, `009`, `022`), `0` failed; executed prior to `feature/Belet-Dereje` boundary commits |

### 6.4 Observed Application & Framework Findings
During live boundary testing on `OrangeHRM OS 5.9.1` (`2026-12-10`), the following genuine issues were observed (note: `documentation/Defect-Report.xlsx` currently remains empty pending team triage):

1. **Password Minimum-Length vs. Strength Policy Contradiction (`TC-ADM-008`):**
   - **Observed Behavior:** `hs_hr_config` sets `auth.password_policy.min_password_length = 8` and `default_required_password_strength = strong` (requiring Zxcvbn `score >= 3`). However, `ZxcvbnPhp\TimeEstimator::guessesToScore()` requires `guesses >= 100,000,005` (`1e8 + 5`) for `score = 3`, while 8-character brute-force combinations cap at `100,000,001` (`score = 2`).
   - **Impact:** Every 8-character password (even with uppercase, lowercase, digits, and symbols) is rejected with `"Your password meets the minimum requirements, but it could be guessable"`. The effective minimum accepted length is `9`, contradicting the documented `8`-character minimum.
2. **Unhandled HTTP 422 Promise Rejection on Oversized Username (`TC-ADM-009`):**
   - **Observed Behavior:** In `SaveSystemUser.vue`, entering `41` characters (`MAX+1`) displays `"Should not exceed 40 characters"` on the form, but the debounced `validateUserName` check still sends `GET /api/v2/admin/validation/user-name?userName=...` without catching the server's `HTTP 422 (Invalid Parameter: userName)` response, triggering an uncaught promise rejection in the browser.
   - **Mitigation in Automation:** Scoped `cy.on('uncaught:exception', ...)` inside `TC-ADM-009` (`targetLength > 40`) while keeping strict error detection enabled for all other tests.
3. **Framework Cleanup Timing on `JobTitlePage.visit()`:**
   - **Observed Behavior:** During the Cypress UI run of `job-titles.cy.js`, 4 created job titles remained listed because `JobTitlePage.visit()` asserts `.oxd-table` visibility without waiting for `.oxd-table-loader` to disappear before `deleteJobTitleIfExists()` checks the DOM.

---

## Chapter 7: Quality Evaluation — Limitations and Recommendations

### 7.1 Identified Limitations
1. **Shared Public Demo Instability:** The public OrangeHRM demo (`opensource-demo.orangehrmlive.com`) is shared globally and periodically resets, making destructive CRUD tests and persistent multi-role (`ESS`) account tests sensitive to external interference.
2. **Remaining Unexecuted Manual Cases & Pending Sync Tasks:**
   - The `8` `Planned – Manual` cases (`TC-ADM-006`, `015`, `023`, `032`, `037`, `042`, `050`, `054`) remain `Not Run` in `documentation/Test-Cases.xlsx`.
   - `documentation/Defect-Report.xlsx` is not yet populated with the observed findings from Section 6.4.
   - Cypress Cloud Run `#1` (`kb1aa3`) reflects the earlier `65` passed / `3` pending run prior to the `TC-ADM-008`, `009`, and `022` implementations on `feature/Belet-Dereje`, and `evidence/cypress-cloud/README.md` still awaits the instructor-invite confirmation screenshot.
3. **Local Environment & Windows Tooling Caveats:**
   - On `Node.js v26.10.0`, `yauzl@2.10.0` (used by Cypress `13.17.0` binary unzip on Windows) silently exits mid-extraction, requiring manual extraction of the downloaded binary archive before `npx cypress verify`.
   - Launching Cypress from Electron-based IDE terminals inherits `ELECTRON_RUN_AS_NODE=1` (`bad option: --smoke-test`), requiring the variable to be cleared before running Cypress.
   - Root `docker-compose.yml` currently specifies fixed port `8080`, which conflicts if another local web service (such as PostgreSQL `PEMHTTPD-x64`) already listens on `8080`.
   - Six `.mp4` files inside `cypress/videos/` remain tracked in Git despite `cypress/videos/` being listed in `.gitignore`, causing default `cypress run` pre-run cleanup to mark them deleted unless `--config trashAssetsBeforeRuns=false` is passed.
4. **Cleanup Synchronization in `JobTitlePage`:** `JobTitlePage.visit()` checks `.oxd-table` visibility without waiting for `.oxd-table-loader` to disappear, allowing `deleteJobTitleIfExists()` to inspect the DOM before rows finish loading.

### 7.2 Quality Improvement Recommendations

#### Recommendations for OrangeHRM (`OS 5.9.1`)
1. **Guard `SaveSystemUser.vue` Unique-Username Validation:** Skip the `/api/v2/admin/validation/user-name` request when client-side length validation (`< 5` or `> 40`) fails, and attach a `.catch()` handler to avoid unhandled promise rejections on `HTTP 422`.
2. **Align Password Length & Strength Policy:** Review the combination of `min_password_length = 8` and `default_required_password_strength = strong` (Zxcvbn `score >= 3`), as 8-character passwords cannot satisfy Zxcvbn's `1e8 + 5` threshold and are rejected regardless of character complexity.

#### Recommendations for the Automation Framework & Project Submission
1. **Wait for `.oxd-table-loader` in `JobTitlePage.visit()`:** Add `cy.get('.oxd-table-loader', { timeout: 20000 }).should('not.exist')` (matching `WorkShiftPage.visit()`) so test cleanup reliably deletes created job titles.
2. **Re-Record Full Suite to Cypress Cloud:** After merging `feature/Belet-Dereje` into `Development`, trigger a fresh `npx cypress run --record` run so Cypress Cloud records all `47` automated cases (`0` pending), and attach the instructor invitation screenshot in `evidence/cypress-cloud/`.
3. **Complete Manual Cases & Defect Log:** Execute the `8` manual cases (`TC-ADM-006`, `015`, `023`, `032`, `037`, `042`, `050`, `054`), record real results in `Test-Cases.xlsx`, and log confirmed application defects in `Defect-Report.xlsx` (consider automating `TC-ADM-015` and `TC-ADM-054`).
4. **Harden Docker & Git Hygiene:** Adopt configurable ports/env vars in `docker-compose.yml` (per `documentation/SetupDocker.md`) and remove tracked `.mp4` binaries from `cypress/videos/` so `.gitignore` prevents accidental video deletions.

---

## Chapter 8: Conclusion

### 8.1 Summary of Achievements
This project delivered a structured, maintainable regression automation framework for the OrangeHRM Administrative Module aligned with the Software Testing Life Cycle (STLC):
- **Planning & Traceability:** Authored `Test-Plan.docx`, `55` formal test cases (`TC-ADM-001`–`055`), and `100%` requirement traceability (`FR-01`–`FR-14` in `RTM.xlsx`).
- **Data-Driven Cypress + POM Framework:** Implemented `8` Page Objects, reusable session/Excel commands, Node-side SheetJS (`xlsx@0.18.5`) tasks, and `6` external Excel datasets (`54` verified data rows across `13` worksheets), covering all `47` planned automated cases (`TC-ADM-008`, `009`, and `022` completed via live boundary verification).
- **Cloud Reporting & Reproducible Local Execution:** Integrated Cypress Cloud (`kb1aa3`) with video evidence and established an isolated local Docker (`OrangeHRM OS 5.9.1` + `MySQL 8.0`) test environment.

### 8.2 Lessons Learned
- **Verify Live Behavior Before Automating:** Observing real OrangeHRM forms and API responses uncovered subtle behaviors (such as Zxcvbn rejecting 8-character complex passwords and the 41-character username `422` rejection) that static assumptions would have missed.
- **Test Data Isolation Prevents Flakiness:** Combining `<timestamp>`-unique records, targeted record cleanup, and an isolated Docker container eliminates cross-test and multi-user interference.
- **Strict Separation of Concerns Improves Maintainability:** Keeping selectors in `cypress/pages/`, data in `test-data/*.xlsx`, and credentials in git-ignored `cypress.env.json` keeps tests readable, secure, and easy to update.

---

## Appendices

### Appendix A: Verification and Execution Commands

```powershell
# 1. Verify all Excel workbooks against Test-Cases.xlsx
npm run data:verify:cases

# 2. Verify Excel -> SheetJS -> cy.task() pipeline (no OrangeHRM required)
npm run cy:run:pipeline

# 3. Run Cypress against local Docker OrangeHRM (clearing IDE Electron flag if set)
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
$env:CYPRESS_BASE_URL = "http://localhost:8081"
npx cypress run --config trashAssetsBeforeRuns=false

# 4. Run a single spec (example: Create User or Job Titles)
npx cypress run --spec cypress/e2e/user-management/create-user.cy.js --config trashAssetsBeforeRuns=false
npx cypress run --spec cypress/e2e/job-management/job-titles.cy.js --config trashAssetsBeforeRuns=false
```

### Appendix B: Project Artifacts Reference

| Artifact | Location | Purpose |
| --- | --- | --- |
| Software Test Plan | `documentation/Test-Plan.docx` | Scope, strategy, requirements (`FR-01`–`14`, `NFR-01`–`06`), risks, acceptance criteria |
| Test Case Suite | `documentation/Test-Cases.xlsx` | 55 designed positive, negative, boundary, and access-control cases |
| Requirement Traceability Matrix | `documentation/RTM.xlsx` | Maps `FR-01`–`FR-14` to `TC-ADM-001`–`055` and execution status |
| Defect Log | `documentation/Defect-Report.xlsx` | Template for logging confirmed defects |
| Phase 5 Data-Driven Guide | `Phase5-README.md` | Excel workbook layout, placeholders, and Node task reference |
| Docker Setup Guide | `documentation/SetupDocker.md` | Local containerized OrangeHRM + MySQL guide |
| Cypress Cloud Guide & Evidence | `documentation/Cypress-Cloud-Execution.md`, `evidence/cypress-cloud/README.md` | Run `#1` (`kb1aa3`) configuration, metrics, and screenshots |
| Final Project Report | `documentation/Final-Report.md` | Consolidated 8-chapter technical & quality evaluation report |
