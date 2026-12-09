# OrangeHRM Admin Cypress Automation

Cypress regression testing framework for the OrangeHRM Open Source Administrative Module (`OrangeHRM OS 5.9.1`), built with the Page Object Model (POM) and external Excel test data read via SheetJS (`xlsx@0.18.5`) and Cypress Node tasks.

## Prerequisites & Setup

Belete Dereje Seifu
1. **Node.js & npm:** Install Node.js (LTS recommended; tested with Cypress `13.17.0` and `xlsx@0.18.5`).
2. **Install dependencies:**
   ```sh
   npm install
   ```
3. **Configure local environment credentials (`cypress.env.json`):**
   Copy `cypress.env.example.json` to `cypress.env.json` (git-ignored) and fill in your values:
   ```json
   {
     "ADMIN_USERNAME": "Admin",
     "ADMIN_PASSWORD": "<admin-password>",
     "ESS_USERNAME": "<ess-username>",
     "ESS_PASSWORD": "<ess-password>",
     "VALID_TEST_PASSWORD": "<test-account-password>",
     "EXISTING_EMPLOYEE": "<existing-employee-name>"
   }
   ```
   Never commit `cypress.env.json` or write real passwords into specs, workbooks, or documentation.
4. **Target URL:** Defaults to `https://opensource-demo.orangehrmlive.com` in `cypress.config.js`. Override when running against a local Docker instance (`documentation/SetupDocker.md`):
   - Linux/macOS/WSL: `CYPRESS_BASE_URL=http://localhost:8080 npm run cy:run`
   - Windows PowerShell:
     ```powershell
     $env:CYPRESS_BASE_URL = "http://localhost:8080"
     npm run cy:run
     ```
   > **Note (IDE terminals on Windows):** If `ELECTRON_RUN_AS_NODE=1` is set in your shell environment, clear it before running Cypress (`Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue`).

## Commands

| Command | Description |
|---|---|
| `npm run data:verify` | Validates all Excel workbooks in `test-data/` using SheetJS (no Cypress required). |
| `npm run data:verify:cases` | Validates workbooks and cross-checks `TestCaseID` values against `documentation/Test-Cases.xlsx`. |
| `npm run cy:run:pipeline` | Runs the Excel-to-Cypress `cy.task()` pipeline check (`cypress/e2e/data-driven/excel-pipeline.cy.js`). |
| `npm run cy:run` | Runs the full Cypress suite headlessly. |
| `npm run cy:open` | Opens the interactive Cypress Test Runner. |
| `npx cypress run --spec <path>` | Runs a single spec, e.g. `npx cypress run --spec cypress/e2e/job-management/job-titles.cy.js`. |

## Project Structure

```text
orangehrm-admin-cypress-automation/
├── cypress/
│   ├── e2e/
│   │   ├── access-control/      # TC-ADM-051..055 (Admin vs ESS & unauthenticated checks)
│   │   ├── auth/                # Login spec
│   │   ├── data-driven/         # Excel -> SheetJS -> cy.task() pipeline spec
│   │   ├── job-management/      # Job Titles, Pay Grades, Employment Status, Job Categories, Work Shifts
│   │   └── user-management/     # Create, Search, Edit, Delete user specs
│   ├── pages/                   # Page Objects (selectors & UI interactions live here only)
│   └── support/                 # commands.js, e2e.js, data-driven.js, excel-reader.js
├── test-data/                   # External Excel workbooks read by Cypress Node tasks
├── scripts/                     # verify-data.js workbook validator
├── documentation/               # Test-Plan.docx, Test-Cases.xlsx, RTM.xlsx, Defect-Report.xlsx, SetupDocker.md, Cypress-Cloud-Execution.md
├── evidence/
│   └── cypress-cloud/           # Phase 7 Cypress Cloud execution summary & screenshots
├── reports/
├── cypress.config.js
├── cypress.env.example.json
└── package.json
```

## Cypress Cloud Execution (Phase 7)

- **Setup & Recording Guide:** [documentation/Cypress-Cloud-Execution.md](documentation/Cypress-Cloud-Execution.md)
- **Execution Summary & Screenshots:** [evidence/cypress-cloud/README.md](evidence/cypress-cloud/README.md) (Run `#1` on `kb1aa3`: 68 total — 65 passed, 0 failed, 3 pending, duration `27:56`)

## How to Add Test Data Rows

1. Open the relevant workbook in `test-data/` (`users.xlsx`, `job-titles.xlsx`, `pay-grades.xlsx`, `employment-status.xlsx`, `job-categories.xlsx`, or `work-shifts.xlsx`).
2. **Do not rename or delete header names in Row 1.** Add new rows below existing data and keep every cell formatted as **Text**.
3. Supply a valid `TestCaseID` (matching `documentation/Test-Cases.xlsx`), `ExpectedResult`, and `Notes`.
4. Use `<timestamp>` for unique run-time values (resolved per row as `yyyyMMddHHmmss` + Excel row number) and `{{ENV_VAR}}` placeholders for values stored in `cypress.env.json`.
5. Run `npm run data:verify:cases` to verify the updated workbook before running Cypress.

---


# **Project 2 – Complete Software Testing Roadmap**

TEAM PROJECT GUIDE · DEBRE BERHAN UNIVERSITY · SOFTWARE ENGINEERING

This roadmap is designed as a shared guide for all four group members. Every member should understand the project, its purpose, the testing concepts, the implementation process, and the final deliverables.

**Our project is not simply about writing Cypress scripts.** It is about applying the Software Testing Life Cycle (STLC) to a real application, designing test cases, automating them, analyzing results, identifying defects, and evaluating software quality.

Assigned project

# **Administrative Module Automation Testing**

**Application:** OrangeHRM Open Source

**Framework:** Cypress

**Language:** JavaScript

**Architecture:** Page Object Model (POM)

**Test data:** Excel + SheetJS

**Reporting:** Cypress Cloud

**Team:** 4 members

**Minimum targets:**

# **45**

Designed test cases

# **35**

Automated test cases

Based on the Project 2 assignment, page 4.

## **1. Understand the project before implementation**

### **1.1 What are we building?**

We are developing an automated regression testing framework that checks whether OrangeHRM's Administrative Module works correctly.

The framework will verify:

- Administrative operations.
- Business rules.
- Record integrity.
- User permissions.
- Valid and invalid inputs.
- Regression behavior.

### **1.2 What application are we testing?**
![alt text](image.png)

Application: OrangeHRM

Official demo: [OrangeHRM Demo Login](https://opensource-demo.orangehrmlive.com/web/index.php/auth/login?utm_source=chatgpt.com)

The main testing workflow is:

![alt text](image-1.png)

### **1.3 Exact testing scope**

| Module            | What we test                                       |
| ----------------- | -------------------------------------------------- |
| User Management   | Create, search, edit, enable/disable, delete users |
| Job Titles        | Create and edit titles                             |
| Pay Grades        | Currency, minimum and maximum salary               |
| Employment Status | Names and duplicate validation                     |
| Job Categories    | Names and duplicate validation                     |
| Work Shifts       | Start/end times and employee assignment            |
| Access Control    | Administrator and employee permissions             |

The public demo is for familiarization and permitted low-impact checks. Use a local or explicitly authorized instance for destructive record changes and multi-role testing. Never perform load testing on the public demo.&#x20;

Quality Assurance and Testing Project_OrangeHRM_App.pdf



## **2. Understand the main software testing concepts**

All four team members should understand these concepts before implementation.

| Concept             | Meaning                                         | Example in our project                  |
| ------------------- | ----------------------------------------------- | --------------------------------------- |
| SQA                 | Activities that help ensure software quality    | Planning standards and reviewing tests  |
| Software Testing    | Evaluating software against expected behavior   | Checking user creation                  |
| STLC                | Structured software testing life cycle          | Planning → Design → Execution → Closure |
| Test Scenario       | A high-level situation to test                  | Verify user creation                    |
| Test Case           | Detailed instructions for testing a scenario    | Enter username, role and password       |
| Test Data           | Inputs used during testing                      | Valid and invalid usernames             |
| Expected Result     | What should happen                              | User is successfully created            |
| Actual Result       | What really happened                            | Recorded during execution               |
| Defect/Bug          | Difference between expected and actual behavior | Duplicate user accepted unexpectedly    |
| Regression Testing  | Checking existing features after changes        | User search still works after editing   |
| Automation Testing  | Executing tests using software tools            | Cypress runs user creation tests        |
| RTM                 | Maps requirements to test cases                 | REQ-USER-001 → TC-USER-001              |
| POM                 | Separates page interactions from test logic     | UserPage.js                             |
| Data-Driven Testing | Runs tests with external datasets               | Excel provides multiple usernames       |

### **2.1 Important testing techniques**

These are specifically relevant to your assignment.

**Equivalence Partitioning**

Divide inputs into groups expected to behave similarly.

Example: valid and invalid usernames.

**Boundary Value Analysis**

Test values at and around limits.

Example: minimum and maximum salary values.

**Decision Table Testing**

Test combinations of conditions and expected outcomes.

Example: username valid + role selected + status enabled.

**State Transition Testing**

Test how a system behaves when moving between states.

Example: user account enabled → disabled.

**Risk-Based Testing**

Prioritize testing based on the likelihood and impact of failure.

Example: prioritize administrator access restrictions over cosmetic labels.

These techniques should be used in the test case design, not just mentioned in the report.&#x20;

Quality Assurance and Testing Project_OrangeHRM_App.pdf



# **3. Complete roadmap: From zero to final submission**

We will follow the six-week sequence in the assignment. Each phase has a purpose, tasks, concepts, and deliverables.

1. **Phase 1 – Requirement Analysis and Test Planning**

   First priority

   **Goal:** Understand what the system must do and what we need to verify.

   Tasks:
   1. Read the assignment carefully.
   2. Study OrangeHRM Admin and Job Management.
   3. Identify functional requirements.
   4. Identify non-functional requirements.
   5. Define in-scope and out-of-scope features.
   6. Define testing strategy and techniques.
   7. Identify project risks.
   8. Assign team responsibilities.
   9. Prepare the Software Test Plan.

   Main concepts:
   - Requirement analysis.
   - Functional requirements.
   - Non-functional requirements.
   - Test planning.
   - Testing scope.
   - Risk analysis.

   **Deliverable:** `Test-Plan.docx`
2. **Phase 2 – Test Case Design and RTM**

   **Goal:** Define exactly what we will test before writing automation code.

   Tasks:
   1. Identify test scenarios for every administrative page.
   2. Write positive test cases.
   3. Write negative test cases.
   4. Write boundary test cases.
   5. Apply testing techniques.
   6. Assign unique test case IDs.
   7. Assign requirement IDs.
   8. Link test cases to requirements.
   9. Identify at least 35 cases for planned automation.

   Main concepts:
   - Test scenario.
   - Test case.
   - Preconditions.
   - Test steps.
   - Expected results.
   - Test priority.
   - Requirement Traceability Matrix.

   **Deliverables:**
   - `Test-Cases.xlsx`
   - `RTM.xlsx`
3. **Phase 3 – Test Data Design and Environment Setup**

   **Goal:** Prepare the application, tools and data required for testing.

   Tasks:
   1. Prepare an authorized OrangeHRM test environment.
   2. Install or verify Node.js and npm.
   3. Configure Cypress.
   4. Configure JavaScript project structure.
   5. Install SheetJS.
   6. Prepare separate Excel datasets for each administrative page.
   7. Configure Git and GitHub.
   8. Configure Cypress Cloud.
   9. Prepare dedicated test accounts.

   Main concepts:
   - Test environment.
   - Test data management.
   - Dependencies.
   - Configuration.
   - Environment variables.
   - Version control.

   **Deliverables:**
   - Working test environment.
   - Excel datasets.
   - GitHub repository.
   - Cypress project configuration.
4. **Phase 4 – Cypress Framework Development**

   Core implementation

   **Goal:** Build a reusable automation framework.

   Tasks:
   1. Initialize Cypress.
   2. Configure `cypress.config.js`.
   3. Create page objects.
   4. Create reusable commands.
   5. Configure hooks.
   6. Implement reliable selectors.
   7. Implement assertions.
   8. Integrate external Excel data using Node-side Cypress tasks.
   9. Implement test isolation.
   10. Implement safe test record cleanup.

   Main concepts:
   - Cypress architecture.
   - Page Object Model.
   - Hooks.
   - Commands.
   - Locators and selectors.
   - Assertions.
   - Fixtures and external data.
   - Test isolation.

   **Deliverable:** Runnable Cypress automation framework.
5. **Phase 5 – Test Execution and Regression Testing**

   **Goal:** Execute the designed test cases and verify application behavior.

   Tasks:
   1. Execute manual test cases.
   2. Execute automated test cases.
   3. Verify expected versus actual results.
   4. Check whether records are correctly saved.
   5. Verify error messages.
   6. Test administrator and employee permissions.
   7. Execute regression tests.
   8. Identify failed and flaky tests.
   9. Record execution evidence.

   Main concepts:
   - Test execution.
   - Smoke testing.
   - Regression testing.
   - Test isolation.
   - Test evidence.
   - Pass, fail, blocked and skipped status.

   **Deliverable:** Completed test execution records.
6. **Phase 6 – Cypress Cloud and Reporting**

   **Goal:** Centralize and analyze automation execution results.

   Tasks:
   1. Configure the Cypress Cloud project.
   2. Connect the project to Cypress Cloud.
   3. Generate and securely configure the record key.
   4. Execute functional runs with recording enabled.
   5. Review test results.
   6. Analyze test failures.
   7. Analyze flaky tests.
   8. Analyze execution duration.
   9. Invite the instructor where supported.
   10. Document subscription limitations and alternatives if necessary.

   Main concepts:
   - Cloud test execution.
   - Centralized reporting.
   - Test run.
   - Flaky test.
   - Execution metrics.
   - Continuous integration concepts.

   **Deliverable:** Cypress Cloud execution evidence and reports.
7. **Phase 7 – Defect Management and Quality Evaluation**

   **Goal:** Identify genuine application defects and evaluate testing outcomes.

   Tasks:
   1. Review failed test cases.
   2. Determine whether each failure is an application defect, automation defect, environment issue or test-data issue.
   3. Record genuine application defects.
   4. Assign severity and priority.
   5. Record reproduction steps.
   6. Verify fixes when available.
   7. Run regression tests.
   8. Calculate testing metrics.
   9. Identify framework limitations.
   10. Recommend improvements.

   Main concepts:
   - Defect lifecycle.
   - Severity.
   - Priority.
   - Defect verification.
   - Execution coverage.
   - Pass/failure rates.
   - Automation coverage.
   - Requirement coverage.

   **Deliverables:**
   - `Defect-Report.xlsx`
   - Quality evaluation report.
   - Testing metrics.
8. **Phase 8 – Final Documentation and Project Closure**

   **Goal:** Prepare a reproducible project that another person can understand and run.

   Tasks:
   1. Document framework architecture.
   2. Document installation and configuration.
   3. Document test execution procedures.
   4. Include test reports.
   5. Include genuine defect records.
   6. Document limitations.
   7. Write quality improvement recommendations.
   8. Prepare the GitHub README.
   9. Organize screenshots and evidence.
   10. Prepare the final report and presentation.

   **Deliverables:**
   - Final project report.
   - GitHub repository.
   - README.
   - Evidence folder.
   - Presentation slides.
   - Live demonstration.

The sequence above follows the assignment's Project 2 tasks A–F and common documentation requirements.&#x20;

Quality Assurance and Testing Project_OrangeHRM_App.pdf

Quality Assurance and Testing Project_OrangeHRM_App.pdf



# **4. Technical architecture and folder structure**

Before coding, all members should understand how the framework components connect.

## **4.1 How the framework works**

**Test Cases**

Define what needs to be tested

**Excel Test Data + SheetJS**

Provide test inputs

**Cypress Test Scripts**

Execute automation instructions

**Page Object Model**

Reusable page interactions and selectors

**OrangeHRM Application**

Application under test

**Assertions**

Expected vs actual

**Cypress Cloud**

Recorded runs

### **4.2 Recommended project structure**

```
orangehrm-admin-automation/
│
├── cypress/
│   ├── e2e/
│   │   ├── auth/
│   │   ├── user-management/
│   │   ├── job-titles/
│   │   ├── pay-grades/
│   │   ├── employment-status/
│   │   ├── job-categories/
│   │   ├── work-shifts/
│   │   └── access-control/
│   │
│   ├── pages/
│   │   ├── LoginPage.js
│   │   ├── UserPage.js
│   │   ├── JobTitlePage.js
│   │   ├── PayGradePage.js
│   │   └── WorkShiftPage.js
│   │
│   ├── fixtures/
│   └── support/
│       ├── commands.js
│       └── e2e.js
│
├── test-data/
│   ├── users.xlsx
│   ├── job-titles.xlsx
│   ├── pay-grades.xlsx
│   ├── employment-status.xlsx
│   ├── job-categories.xlsx
│   └── work-shifts.xlsx
│
├── documentation/
│   ├── Test-Plan.docx
│   ├── Test-Cases.xlsx
│   ├── RTM.xlsx
│   └── Defect-Report.xlsx
│
├── reports/
├── evidence/
├── cypress.config.js
├── package.json
├── .gitignore
└── README.md
```

This is our recommended implementation structure, not a mandatory structure specified by the assignment.

## **4.3 Understand the main technical components**

| Component     | Responsibility                                       |
| ------------- | ---------------------------------------------------- |
| Cypress       | Browser automation and test execution                |
| JavaScript    | Programming language for test scripts                |
| POM           | Organizes reusable page interactions                 |
| Hooks         | Setup and cleanup using `before`, `beforeEach`, etc. |
| Commands      | Reusable Cypress operations                          |
| SheetJS       | Reads Excel workbooks                                |
| Node task     | Reads external Excel data on the Node side           |
| Assertions    | Verify expected behavior                             |
| Cypress Cloud | Stores and analyzes recorded test runs               |
| Git           | Tracks source code changes                           |
| GitHub        | Hosts and shares the project                         |

**Important:** Excel datasets must remain separate from test scripts. The assignment specifically requires separate external datasets for every administrative page and reading them through a Node-side Cypress task.&#x20;

Quality Assurance and Testing Project_OrangeHRM_App.pdf



# **5. Four-member team organization**

Every member has a primary responsibility, but nobody should work in isolation.

| Member   | Primary responsibility      | Main output                                  |
| -------- | --------------------------- | -------------------------------------------- |
| Member 1 | User Management             | User test cases and automation               |
| Member 2 | Job Management              | Job test cases and automation                |
| Member 3 | Framework Development       | Cypress, POM, SheetJS integration            |
| Member 4 | Reporting and Documentation | Cypress Cloud, defects, GitHub, final report |

### **Shared responsibilities**

All four members must:

- Understand the test plan.
- Understand the RTM.
- Review test cases.
- Review automation code.
- Participate in integration.
- Understand test results.
- Prepare for the final demonstration.

**Important:** The instructor may select presenters randomly. Every member must be able to explain and defend any part of the project.&#x20;

Quality Assurance and Testing Project_OrangeHRM_App.pdf



# **6. All required project deliverables**

Use this checklist to track completion.

**Project completion tracker**

# **0/22**

**1. Planning and design**

Test Plan document

45 or more test cases

Requirement Traceability Matrix

Requirement analysis

**2. Test data and framework**

Separate Excel datasets for each administrative page

Cypress configuration

Page Object Model

Reusable commands and hooks

Node-side Excel integration

Runnable automation framework

**3. Execution and reporting**

At least 35 automated cases

Test execution records

Cypress Cloud recorded runs

Test execution reports

Genuine defect records

Testing metrics

**4. Final submission**

GitHub repository

README with setup and execution commands

Final project report

Screenshots and test evidence

Limitations and improvement recommendations

Presentation and live demonstration

Reset trackerUse this checklist to monitor real progress. Check items only when completed and verified.

# **7. Testing metrics everyone should understand**

At the end, we need to explain whether the testing was successful.

| Metric                  | What it measures                                |
| ----------------------- | ----------------------------------------------- |
| Test execution coverage | Percentage of designed test cases executed      |
| Pass rate               | Percentage of executed tests that passed        |
| Failure rate            | Percentage of executed tests that failed        |
| Automation coverage     | Percentage of designed cases automated          |
| Requirement coverage    | Percentage of requirements linked to test cases |
| Defect closure rate     | Percentage of recorded defects closed           |

For example:

\\[ \text{Automation Coverage} = \frac{\text{Automated Test Cases}}{\text{Total Test Cases}}\times100 \\]

If we design 45 test cases and automate 35:

\\[ \frac{35}{45}\times100=77.78\\% \\]

This is automation coverage, not test pass rate.

Do not count blocked or skipped cases as passed. Report them separately.&#x20;

Quality Assurance and Testing Project_OrangeHRM_App.pdf



# **8. Six-week implementation schedule**

Your instructor's assignment specifies this schedule:

| Week   | Milestone                               | Main output               |
| ------ | --------------------------------------- | ------------------------- |
| Week 1 | Requirement analysis and test planning  | Test plan                 |
| Week 2 | Test design, data and environment setup | Test cases, RTM, datasets |
| Week 3 | Framework development                   | Cypress framework         |
| Week 4 | Framework completion and execution      | Automated execution       |
| Week 5 | Defect analysis and quality evaluation  | Reports and metrics       |
| Week 6 | Documentation and demonstration         | Final submission          |

Quality Assurance and Testing Project_OrangeHRM_App.pdf

Deadline reminder

The assignment states December 10, 2026 as the submission deadline. Today is December 7, 2026. The six-week schedule therefore cannot be followed from scratch before that deadline. Confirm with your instructor whether an extension or adjusted schedule is available. Do not fabricate completed tests or evidence to compensate for the short timeline.

# **9. Final report structure**

Your final report should follow the eight chapters specified in the assignment.

| Chapter    | Content                                                   |
| ---------- | --------------------------------------------------------- |
| 1          | Introduction: background, problem, objectives and scope   |
| 2          | Requirement analysis: business and system requirements    |
| 3          | Testing methodology: strategy, techniques and environment |
| 4          | Test design: cases, data and traceability                 |
| 5          | Framework implementation: architecture and configuration  |
| 6          | Execution and results: reports, metrics and defects       |
| 7          | Quality evaluation: limitations and recommendations       |
| 8          | Conclusion: achievements and lessons learned              |
| Appendices | References, scripts, evidence and repository links        |

Quality Assurance and Testing Project_OrangeHRM_App.pdf

# **10. Rules all team members must follow**

1. Never create fake test results or defects.
2. Never use real employee personal information.
3. Keep credentials outside GitHub source code.
4. Use unique test records.
5. Clean up only records created by your tests.
6. Avoid fixed waits in Cypress.
7. Use reliable selectors.
8. Keep tests independent.
9. Verify actual saved data, not only success messages.
10. Maintain Git history and document each member's contribution.
11. Confirm application features and business rules in the installed OrangeHRM version.
12. Use authorized environments for destructive and multi-role tests.

These rules reflect the assignment's professional guidelines.&#x20;

Quality Assurance and Testing Project_OrangeHRM_App.pdf



# **11. Our immediate starting sequence**

Since your team is preparing documentation first, follow this order:

1. **Complete the Test Plan**

   File: `Test-Plan.docx`
2. **Complete test case design**

   File: `Test-Cases.xlsx`

   Minimum: 45 test cases.
3. **Complete requirement traceability**

   File: `RTM.xlsx`

   Every requirement must map to test cases.
4. **Prepare external test datasets**

   Separate Excel files for each administrative page.
5. **Prepare the implementation environment**

   Verify Cypress, Node.js, SheetJS, GitHub and authorized OrangeHRM access.

## **12. Recommended team knowledge-sharing process**

Before starting each phase, conduct a short team meeting:

- Member responsible explains the task.
- Other members review the requirements.
- Agree on IDs, naming conventions and expected results.
- Implement the work.
- Review the result together.
- Update the project tracker.

This prevents four people from developing incompatible parts of the same framework.

**Our working principle:** Understand → Plan → Design → Implement → Execute → Analyze → Document → Demonstrate.

## **13. Official project reference**

Keep the original assignment PDF as the primary authority for scope and minimum requirements.

Quality Assurance and Testing Project_OrangeHRM_App.pdfQuality Assurance and Testing Project – OrangeHRM assignment PDF. Project 2 scope and tasks, page 4.

**Final recommendation:** Share this roadmap with all four members before dividing implementation tasks. Everyone should understand the complete testing lifecycle, even if each person has a different primary responsibility.
