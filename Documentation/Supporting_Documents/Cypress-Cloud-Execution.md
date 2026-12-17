# Cypress Cloud Execution Documentation

## 1. Overview

This document describes how the **OrangeHRM Admin Cypress Automation** suite is connected to **Cypress Cloud** and summarises the recorded execution evidence.

- **Project ID:** `kb1aa3` (configured in [`cypress.config.js`](../cypress.config.js))
- **Video Recording:** Enabled (`video: true` in [`cypress.config.js`](../cypress.config.js))
- **Evidence & Summary:** [`evidence/cypress-cloud/README.md`](../evidence/cypress-cloud/README.md)

---

## 2. How to Record a Run

### Prerequisites

1. The local Docker/Podman OrangeHRM environment must be running (see §3 below).
2. `cypress.env.json` must be populated (copied from [`cypress.env.example.json`](../cypress.env.example.json); never commit it).
3. The Cypress Cloud **Record Key** for project `kb1aa3` must be obtained from:
   `https://cloud.cypress.io/projects/kb1aa3/settings`

### Commands

**Linux/macOS:**
```bash
CYPRESS_BASE_URL=http://localhost:8080 \
CYPRESS_RECORD_KEY=<your-record-key> \
npx cypress run --record --branch feat/cypress-cloud-development-2 --config trashAssetsBeforeRuns=false
```

**Or set the key once in your shell session (never commit it):**
```bash
export CYPRESS_RECORD_KEY=<your-record-key>
CYPRESS_BASE_URL=http://localhost:8080 npx cypress run --record --branch feat/cypress-cloud-development-2 --config trashAssetsBeforeRuns=false
```

> The `--branch` flag labels the run correctly in Cypress Cloud. Omit it to let Cypress detect the branch automatically from Git.

---

## 3. Local Docker Environment Setup (required before recording)

Containers are started via Podman (or Docker Compose on systems with Docker access):

```bash
# Pull images
podman pull docker.io/mysql:8.0
podman pull docker.io/orangehrm/orangehrm:latest

# Create pod
podman pod create --name orangehrm-pod -p 8080:80

# Start database
podman run -d --pod orangehrm-pod --name orangehrm-db \
  -e MYSQL_ROOT_PASSWORD=RootPass123 \
  -e MYSQL_DATABASE=orangehrm \
  -e MYSQL_USER=orangehrm \
  -e MYSQL_PASSWORD=OhrmPass123 \
  docker.io/mysql:8.0

# Wait ~15 seconds, then start OrangeHRM
podman run -d --pod orangehrm-pod --name orangehrm \
  -e ORANGEHRM_DATABASE_HOST=127.0.0.1 \
  -e ORANGEHRM_DATABASE_USER=orangehrm \
  -e ORANGEHRM_DATABASE_PASSWORD=OhrmPass123 \
  -e ORANGEHRM_DATABASE_NAME=orangehrm \
  docker.io/orangehrm/orangehrm:latest

# Run CLI installer (uses cli_install_config.yaml written into the container)
podman exec orangehrm php /var/www/html/installer/cli_install.php
```

**Verified on:** 2026-12-16 · OrangeHRM OS 5.9.1 · `http://localhost:8080`

> **Admin password note:** A fresh OrangeHRM install forces a weak-password change on first login. The admin credentials in `cypress.env.json` must use a **strong** password matching OrangeHRM's policy (min 8 chars, upper + lower + digit + symbol). After install, set the password with:
> ```bash
> NEW_HASH=$(podman exec orangehrm php -r "echo password_hash('<your-strong-password>', PASSWORD_BCRYPT, ['cost'=>12]);")
> podman exec orangehrm-db mysql -u orangehrm -pOhrmPass123 orangehrm \
>   -e "UPDATE ohrm_user SET user_password='${NEW_HASH}' WHERE user_name='admin';"
> podman exec orangehrm-db mysql -u orangehrm -pOhrmPass123 orangehrm \
>   -e "DELETE FROM ohrm_enforce_password;"
> ```
> Then set `ADMIN_PASSWORD` in `cypress.env.json` to match.

---

## 4. Data Verification (required before recording)

```bash
npm run data:verify:cases
```

Expected output: **54 data rows, 45 distinct test cases referenced. All workbooks passed.**

---

## 5. Recorded Run Summary

### Run #1 — Development (prior recording, public demo target)

| Item | Value |
|------|-------|
| **Cloud URL** | `https://cloud.cypress.io/projects/kb1aa3/runs/1` |
| **Branch** | `development` |
| **Target** | `https://opensource-demo.orangehrmlive.com` |
| **Environment** | Windows 10, Electron 118, Cypress 13.17.0, Node v24.13.0 |
| **Specs** | 12 |
| **Total Tests** | 68 |
| **Passed** | 65 |
| **Failed** | 0 |
| **Pending** | 3 (`TC-ADM-008`, `TC-ADM-009`, `TC-ADM-022`) |
| **Duration** | 27:56 |

**Note:** Run #1 reflects an earlier implementation. `TC-ADM-015` and `TC-ADM-054` were added after Run #1, boundary tests (`TC-ADM-008`, `TC-ADM-009`, `TC-ADM-022`) are now automated (`49 / 55` automated, `0` pending in code), and genuine defects `DEF-001` & `DEF-002` were logged in [`Defect-Report.xlsx`](Defect-Report.xlsx). *(Note: `data-driven/excel-pipeline.cy.js` runs Node-side SheetJS tasks via `cy.task()` without `cy.visit()`, so its video shows `about:blank` while all 19 assertions pass.)*

---

### Run #2 — Local Verified Execution (pending Cloud recording)

**Local full-suite execution completed on 2026-12-16 at 14:59 UTC.**  
Target: `http://localhost:8080` (OrangeHRM OS 5.9.1, local Docker/Podman)  
Branch: `feat/cypress-cloud-development-2`

| Item | Value |
|------|-------|
| **Branch** | `feat/cypress-cloud-development-2` |
| **Target** | `http://localhost:8080` (local Docker) |
| **Environment** | Linux (Fedora 43), Electron 118, Cypress 13.17.0, Node v22.22.2 |
| **Specs** | 12 |
| **Total Tests** | **70** |
| **Passed** | **70** |
| **Failed** | **0** |
| **Pending** | **0** |
| **Skipped** | 0 |
| **Local Duration** | 15:30 |
| **Cloud Run** | Pending — record key required (see §2) |

#### Spec-by-Spec Results (Local Run, 2026-12-16)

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

| Item | Run #1 | Run #2 (local) |
|------|--------|----------------|
| Total tests | 68 | **70** |
| Pending | 3 | **0** |
| TC-ADM-015 (re-enable user) | Missing | ✔ |
| TC-ADM-054 (ESS Job URL restriction) | Missing | ✔ |
| TC-ADM-008 (password boundary) | Pending | ✔ Passes |
| TC-ADM-009 (username boundary) | Pending | ✔ Passes |
| TC-ADM-022 (title max-length) | Pending | ✔ Passes |
| Target | Public demo | Local Docker 5.9.1 |

---

## 6. Instructor Access

To grant instructor access to Cypress Cloud project `kb1aa3`:

1. Open `https://cloud.cypress.io/projects/kb1aa3/settings/members` while logged in as the project owner.
2. Click **Invite** and enter the instructor's email address (`Erku K.`).
3. Assign the **Viewer** or **Member** role.
4. Save the invitation and capture a screenshot of the Users page in [`evidence/cypress-cloud/screenshots/`](../evidence/cypress-cloud/screenshots/).
5. Update `evidence/cypress-cloud/README.md` §4 with the status once confirmed.

---

## 7. Run the Cloud Recording

Once the record key is available, execute:

```bash
cd /path/to/orangehrm-admin-cypress-automation
npm run data:verify:cases          # must show: All workbooks passed
export CYPRESS_RECORD_KEY=<key>
CYPRESS_BASE_URL=http://localhost:8080 \
  npx cypress run --record --branch feat/cypress-cloud-development-2
```

The resulting Cloud run URL will be:
`https://cloud.cypress.io/projects/kb1aa3/runs/<N>`

Update `evidence/cypress-cloud/README.md` with the run number, URL, and results after recording.
