# Cypress Cloud Execution Documentation (Phase 7)

- **Project ID:** `kb1aa3` (configured in [`cypress.config.js`](../cypress.config.js))
- **Video Recording:** Enabled (`video: true` in [`cypress.config.js`](../cypress.config.js))
- **Evidence Folder:** [`evidence/cypress-cloud/README.md`](../evidence/cypress-cloud/README.md)

---

## 1. How to Record a Run

1. Configure local credentials in `cypress.env.json` (from [`cypress.env.example.json`](../cypress.env.example.json); never commit `cypress.env.json`).
2. Run with your Cypress Cloud Record Key (never commit the key):
   ```bash
   npx cypress run --record --key <YOUR_RECORD_KEY> --config trashAssetsBeforeRuns=false
   ```

---

## 2. Recorded Run Results (Run #1)

- **Branch:** `development`
- **Target URL:** `https://opensource-demo.orangehrmlive.com`
- **Specs:** `12` (`68` total `it` blocks: `65` passed, `0` failed, `3` pending, `27:56` duration)
- **Subsequent Updates:** The `3` pending boundary tests (`TC-ADM-008`, `009`, `022`) plus `TC-ADM-015` and `TC-ADM-054` were implemented and verified (`49 / 55` automated, `0` pending in code), and genuine defects `DEF-001` & `DEF-002` were logged in [`Defect-Report.xlsx`](Defect-Report.xlsx).

*(Note: `data-driven/excel-pipeline.cy.js` runs Node-side SheetJS tasks via `cy.task()` without `cy.visit()`, so its video shows `about:blank` while all 19 assertions pass.)*

---

## 3. Instructor Access

1. In Cypress Cloud (`kb1aa3`), open **Settings → Users**.
2. Invite the instructor (`Erku K.`) with **Member** or **Viewer** access and save the confirmation screenshot in [`evidence/cypress-cloud/screenshots/`](../evidence/cypress-cloud/screenshots/).
