# Cypress Cloud Execution Evidence (Phase 7)

This folder contains the execution evidence and test execution summary for **Issue #8 (Phase 7 – Cypress Cloud)** of the OrangeHRM Administrative Module Automation project.

> **Note:** `reports/*` is git-ignored in `.gitignore`, so committed execution evidence is stored here under `evidence/cypress-cloud/`.

---

## 1. Test Execution Summary

| Item | Value |
|---|---|
| **Cypress Cloud Project ID** | `kb1aa3` |
| **Cloud Run** | Run `#1` (`https://cloud.cypress.io/projects/kb1aa3/runs/1`) |
| **Branch** | `development` |
| **Target Application (`baseUrl`)** | `https://opensource-demo.orangehrmlive.com` |
| **Environment** | Windows 10 (`10.0.26200`), Electron `118`, Cypress `13.17.0`, Node `v24.13.0` |
| **Total Specs** | 12 |
| **Total Tests** | 68 |
| **Passed** | 65 |
| **Failed** | 0 |
| **Pending** | 3 |
| **Skipped** | 0 |
| **Cloud Recorded Run Duration** | `27:56` |
| **Local Pre-Cloud Run Duration** | `14:03` |

### Spec-by-Spec Breakdown

| Spec | Total | Passed | Failed | Pending | Skipped |
|---|---:|---:|---:|---:|---:|
| `access-control/access-control.cy.js` | 4 | 4 | 0 | 0 | 0 |
| `auth/login.cy.js` | 2 | 2 | 0 | 0 | 0 |
| `data-driven/excel-pipeline.cy.js` | 19 | 19 | 0 | 0 | 0 |
| `job-management/employment-status.cy.js` | 4 | 4 | 0 | 0 | 0 |
| `job-management/job-categories.cy.js` | 4 | 4 | 0 | 0 | 0 |
| `job-management/job-titles.cy.js` | 5 | 4 | 0 | 1 | 0 |
| `job-management/pay-grades.cy.js` | 8 | 8 | 0 | 0 | 0 |
| `job-management/work-shifts.cy.js` | 7 | 7 | 0 | 0 | 0 |
| `user-management/create-user.cy.js` | 8 | 6 | 0 | 2 | 0 |
| `user-management/delete-user.cy.js` | 2 | 2 | 0 | 0 | 0 |
| `user-management/edit-user.cy.js` | 2 | 2 | 0 | 0 | 0 |
| `user-management/search-user.cy.js` | 3 | 3 | 0 | 0 | 0 |
| **Total** | **68** | **65** | **0** | **3** | **0** |

### Subsequent Code Updates (`2026-12-10` – `2026-12-16`)
- The `3` pending boundary tests (`TC-ADM-008`, `TC-ADM-009`, `TC-ADM-022`) plus `TC-ADM-015` and `TC-ADM-054` were implemented and verified (`49 / 55` automated, `0` pending in code).

---

## 2. Failure & Defect Analysis (Member 3 & Team)

- **Recorded Run #1 Failures:** `0` tests failed in Run `#1`.
- **Genuine Defects Logged in [`documentation/Defect-Report.xlsx`](../../documentation/Defect-Report.xlsx):**
  - **`DEF-001` (Medium — User Management / `TC-ADM-008`):** `OrangeHRM OS 5.9.1` sets `min_password_length = 8` with `strong` policy (Zxcvbn `score >= 3`, `guesses >= 100,000,005`), causing valid 8-character complex passwords to be rejected (`score = 2`); effective minimum length is `9`.
  - **`DEF-002` (Low — User Management / `TC-ADM-009`):** Entering `> 40` characters in Add User displays `"Should not exceed 40 characters"`, but `SaveSystemUser.vue` still sends `GET /api/v2/admin/validation/user-name` without catching the `HTTP 422` response.

---

## 3. Screenshots & Videos

Captured Cypress Cloud screenshots in [`screenshots/`](./screenshots/):

- [x] [`01-cypress-cloud-dashboard.png`](./screenshots/01-cypress-cloud-dashboard.png) — Cypress Cloud project dashboard / overview (`kb1aa3`)
- [x] [`02-run-1-summary.png`](./screenshots/02-run-1-summary.png) — Run `#1` overview showing 65 passed, 0 failed, 3 pending, and duration `27:56`
- [x] [`03-specs-breakdown.png`](./screenshots/03-specs-breakdown.png) — Specs breakdown view
- [x] [`04-test-results-passed-video.png`](./screenshots/04-test-results-passed-video.png) — Passed test results with video view
- [x] [`05-test-results-passed.png`](./screenshots/05-test-results-passed.png) — Passed test results list
- [x] [`06-pending-or-failure-details.png`](./screenshots/06-pending-or-failure-details.png) — Pending test details view (`0` failures)
- [x] [`07-specs-breakdown.png`](./screenshots/07-specs-breakdown.png) — Additional specs breakdown view
- [x] [`08-video-playback-evidence.png`](./screenshots/08-video-playback-evidence.png) — Video playback evidence
- [ ] `instructor-access-invite.png` — Cypress Cloud project/organization Users page confirming instructor invitation/access

> **Execution Videos:** Video recording is enabled (`video: true` in `cypress.config.js`). Videos for all 12 specs are hosted in Cypress Cloud under Run `#1` (and generated locally in git-ignored `cypress/videos/`).

---

## 4. Team & Instructor Access Confirmation

- **Cypress Cloud Project:** `kb1aa3`
- **Team Members & Instructor (`Erku K.`):** Invited via Cypress Cloud **Users & Teams** (`Member` / `Viewer` access).
- **Confirmation Screenshot:** Save as `instructor-access-invite.png` in [`screenshots/`](./screenshots/) once accepted.
