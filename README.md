# OrangeHRM Admin Cypress Tests

Cypress test scaffold for OrangeHRM Admin workflows.

## Setup

```sh
npm install
```

By default, tests target the OrangeHRM demo site. Override the URL when needed:

```sh
CYPRESS_BASE_URL=https://your-orangehrm-instance.example npm run cy:run
```

On Windows PowerShell, set the URL for the current session with:

```powershell
$env:CYPRESS_BASE_URL = "https://your-orangehrm-instance.example"
npm run cy:run
```

## Run Cypress

```sh
npm run cy:open
npm run cy:run
```

Place specs under `cypress/e2e/`, reusable page objects in `cypress/pages/`,
and shared browser commands in `cypress/support/commands.js`. Blank Excel
templates are provided under `test-data/`; matching Cypress fixture data can
be kept in `cypress/fixtures/test-data/`.
