# Cypress Cloud Execution Documentation (Phase 7)

## 1. Overview
This document describes how the **OrangeHRM Admin Cypress Automation** suite is connected to **Cypress Cloud** and summarizes the Phase 7 execution evidence.

- **Project ID:** `kb1aa3` (configured in [`cypress.config.js`](../cypress.config.js))
- **Video Recording:** Enabled (`video: true` in [`cypress.config.js`](../cypress.config.js))
- **Evidence & Summary:** [`evidence/cypress-cloud/README.md`](../evidence/cypress-cloud/README.md)

---

## 2. How to Record a Run to Cypress Cloud

1. Ensure local environment variables are configured in `cypress.env.json` (copied from [`cypress.env.example.json`](../cypress.env.example.json); never commit `cypress.env.json`).
2. Obtain the Cypress Cloud **Record Key** from Cypress Cloud Project Settings (never commit the key to Git).
3. Run the suite with recording enabled:
   ```bash
   npx cypress run --record --config projectId=kb1aa3 --key <YOUR_RECORD_KEY>
   ```
   Or set `CYPRESS_RECORD_KEY` in your shell environment and run:
   ```bash
   npx cypress run --record
   ```

---

## 3. Recorded Run Results (Run #1)

- **Branch:** `development`
- **Target URL:** `https://opensource-demo.orangehrmlive.com`
- **Specs:** 12
- **Tests Executed:** 68 total (`65` passed, `0` failed, `3` pending, `0` skipped)
- **Cloud Duration:** `27:56`

The 3 pending tests (`TC-ADM-008`, `TC-ADM-009`, `TC-ADM-022`) are boundary tests marked pending in the suite.

Note on `data-driven/excel-pipeline.cy.js`: this spec verifies the Node-side SheetJS Excel reader (`cy.task('listExcelSheets')` and `cy.task('readExcel')`) without visiting a browser URL, so its recorded video displays `about:blank` ("Default blank page") while all 19 assertions pass.

---

## 4. Instructor Access

To provide instructor access to Cypress Cloud:
1. Open the Cypress Cloud organization/project (`kb1aa3`).
2. Navigate to **Settings → Users** (or Organization **Users**).
3. Invite the instructor's email address with the appropriate role (e.g., **Member** or **Viewer**).
4. Verify the instructor accepts/can view the project and store confirmation screenshot `07-instructor-access-invite.png` in [`evidence/cypress-cloud/screenshots/`](../evidence/cypress-cloud/screenshots/).
