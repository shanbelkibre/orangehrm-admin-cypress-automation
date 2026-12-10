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
