# Cypress Cloud Execution Evidence

This folder contains execution evidence for the OrangeHRM Administrative Module Automation project (Phase 7 — Cypress Cloud).

> `reports/*` is git-ignored. All committed evidence is stored here under `evidence/cypress-cloud/`.

---

## 1. Run Summary

### Run #1 — Development (public demo, prior recording)

| Item | Value |
|------|-------|
| **Cypress Cloud URL** | `https://cloud.cypress.io/projects/kb1aa3/runs/1` |
| **Branch** | `development` |
| **Target** | `https://opensource-demo.orangehrmlive.com` |
| **Environment** | Windows 10 (10.0.26200), Electron 118, Cypress 13.17.0, Node v24.13.0 |
| **Total Specs** | 12 |
| **Total Tests** | 68 |
| **Passed** | 65 |
| **Failed** | 0 |
| **Pending** | 3 |
| **Skipped** | 0 |
| **Cloud Duration** | 27:56 |

### Spec-by-Spec Breakdown (Run #1)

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

**Pending tests in Run #1:** `TC-ADM-022` (`job-titles.cy.js`), `TC-ADM-008` and `TC-ADM-009` (`create-user.cy.js`). These boundary tests were completed after Run #1 (`49 / 55` automated, `0` pending in code).

---

### Run #2 — feat/cypress-cloud-development-2 (local Docker, 2026-12-16)

**Status: Local execution complete — 70/70 passed. Cypress Cloud recording pending record key.**

| Item | Value |
|------|-------|
| **Cloud URL** | `https://cloud.cypress.io/projects/kb1aa3/runs/2` *(pending recording)* |
| **Branch** | `feat/cypress-cloud-development-2` |
| **Target** | `http://localhost:8080` (OrangeHRM OS 5.9.1, local Podman/Docker) |
| **Environment** | Linux (Fedora 43), Electron 118, Cypress 13.17.0, Node v22.22.2 |
| **Total Specs** | 12 |
| **Total Tests** | **70** |
| **Passed** | **70** |
| **Failed** | **0** |
| **Pending** | **0** |
| **Skipped** | 0 |
| **Local Duration** | 15:30 |
| **Data verification** | ✔ 54 rows, 45 cases — `npm run data:verify:cases` passed |
| **Date executed** | 2026-12-16 14:59 UTC |

#### Spec-by-Spec Breakdown (Run #2 local)

| Spec | Total | Passed | Failed | Pending | Duration |
|------|------:|-------:|-------:|--------:|---------|
| `access-control/access-control.cy.js` | 5 | 5 | 0 | 0 | 1:15 |
| `auth/login.cy.js` | 2 | 2 | 0 | 0 | 0:08 |
| `data-driven/excel-pipeline.cy.js` | 19 | 19 | 0 | 0 | 0:03 |
| `job-management/employment-status.cy.js` | 4 | 4 | 0 | 0 | 0:53 |
| `job-management/job-categories.cy.js` | 4 | 4 | 0 | 0 | 0:53 |
| `job-management/job-titles.cy.js` | 5 | 5 | 0 | 0 | 1:09 |
| `job-management/pay-grades.cy.js` | 8 | 8 | 0 | 0 | 2:02 |
| `job-management/work-shifts.cy.js` | 7 | 7 | 0 | 0 | 1:27 |
| `user-management/create-user.cy.js` | 8 | 8 | 0 | 0 | 3:35 |
| `user-management/delete-user.cy.js` | 2 | 2 | 0 | 0 | 0:54 |
| `user-management/edit-user.cy.js` | 3 | 3 | 0 | 0 | 2:19 |
| `user-management/search-user.cy.js` | 3 | 3 | 0 | 0 | 0:47 |
| **Total** | **70** | **70** | **0** | **0** | **15:30** |

#### Improvements vs Run #1

| Item | Run #1 | Run #2 |
|------|:------:|:------:|
| Total tests | 68 | **70** |
| Pending tests | 3 | **0** |
| TC-ADM-015 present | ✗ | ✔ |
| TC-ADM-054 present | ✗ | ✔ |
| TC-ADM-008 boundary | Pending | ✔ Passes |
| TC-ADM-009 boundary | Pending | ✔ Passes |
| TC-ADM-022 boundary | Pending | ✔ Passes |
| Target environment | Public demo | Local Docker 5.9.1 |

---

## 2. Failure Analysis

**Run #1 Failures:** 0 tests failed.

**Run #2 Failures:** 0 tests failed.

**Root cause of initial login failure during setup (resolved):** OrangeHRM 5.9.1 enforces a forced-password-change on first login when the admin password does not meet the strong-password policy. This produced a redirect to `/auth/changeWeakPassword` before the test suite could proceed. Resolution: the admin password was updated to a strong value directly in the database (`UPDATE ohrm_user … WHERE user_name='admin'`) and the `ohrm_enforce_password` rows were deleted. This is a one-time setup step, not an application defect.

**Genuine Defects Logged in [`documentation/Defect-Report.xlsx`](../../documentation/Defect-Report.xlsx):**
- **`DEF-001` (Medium — User Management / `TC-ADM-008`):** `OrangeHRM OS 5.9.1` sets `min_password_length = 8` with `strong` policy (Zxcvbn `score >= 3`, `guesses >= 100,000,005`), causing valid 8-character complex passwords to be rejected (`score = 2`); effective minimum length is `9`.
- **`DEF-002` (Low — User Management / `TC-ADM-009`):** Entering `> 40` characters in Add User displays `"Should not exceed 40 characters"`, but `SaveSystemUser.vue` still sends `GET /api/v2/admin/validation/user-name` without catching the `HTTP 422` response.

---

## 3. Screenshots

| File | Description | Status |
|------|-------------|--------|
| `01-cypress-cloud-dashboard.png` | Cypress Cloud project dashboard (`kb1aa3`) | ✔ captured (Run #1) |
| `02-run-1-summary.png` | Run #1 overview: 65 passed, 0 failed, 3 pending, 27:56 | ✔ captured (Run #1) |
| `03-specs-breakdown.png` | Run #1 specs list | ✔ captured (Run #1) |
| `04-test-results-passed-video.png` | Run #1 passed tests with video | ✔ captured (Run #1) |
| `05-test-results-passed.png` | Run #1 passed test list | ✔ captured (Run #1) |
| `06-pending-or-failure-details.png` | Run #1 pending test details | ✔ captured (Run #1) |
| `07-specs-breakdown.png` | Run #1 additional specs view | ✔ captured (Run #1) |
| `08-video-playback-evidence.png` | Run #1 video playback evidence | ✔ captured (Run #1) |
| `09-run-2-cloud-summary.png` | Run #2 Cypress Cloud overview (70 passed, 0 pending) | ⬜ capture after recording |
| `10-instructor-access-invite.png` | Cypress Cloud Users page showing instructor invitation | ⬜ capture after inviting |

> **Videos:** `video: true` is set in `cypress.config.js`. All 12 spec videos are recorded locally in `cypress/videos/` (git-ignored) and uploaded to Cypress Cloud during `--record` runs.

---

## 4. Team & Instructor Access

| Item | Value |
|------|-------|
| **Cypress Cloud Project** | `kb1aa3` |
| **Settings URL** | `https://cloud.cypress.io/projects/kb1aa3/settings/members` |
| **Instructor** | `Erku K.` |
| **Role to assign** | Viewer or Member |
| **Status** | ⬜ Pending — confirmation screenshot required |

**Steps to complete:**
1. Log into Cypress Cloud as the project owner (`shanbelkibre` account).
2. Go to **Project Settings → Members → Invite**.
3. Enter the instructor's email address (`Erku K.`).
4. Assign **Viewer** role (or **Member** if the instructor needs to run tests).
5. Click **Send Invite**.
6. Capture a screenshot of the resulting Members page and save it as `evidence/cypress-cloud/screenshots/10-instructor-access-invite.png`.
7. Update the Status row above to `✔ Invited — [date]` and note whether the instructor accepted.

---

## 5. How to Complete the Cloud Recording

The local 70-test execution is verified. To record it in Cypress Cloud:

```bash
# 1. Confirm all workbooks pass
npm run data:verify:cases

# 2. Confirm local Docker is running and OrangeHRM is at http://localhost:8080
curl -s http://localhost:8080/web/index.php/auth/login -o /dev/null -w "%{http_code}"
# Expected: 200

# 3. Set the record key (obtain from https://cloud.cypress.io/projects/kb1aa3/settings)
export CYPRESS_RECORD_KEY=<your-record-key>

# 4. Run with recording
CYPRESS_BASE_URL=http://localhost:8080 \
  npx cypress run --record --branch feat/cypress-cloud-development-2

# 5. After the run completes, the Cloud URL will be printed.
#    Save the run number and update this README's Run #2 table above.
```

**Expected result:** 70 tests, 70 passed, 0 failed, 0 pending, ~15–18 min duration.
