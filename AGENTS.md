# AGENTS.md – Rules for AI Agents in This Repository

Project: OrangeHRM Administrative Module Automation (Project 2)
Institution: Debre Berhan University, Department of Software Engineering
Course: Software Quality Assurance and Software Testing
Stack: Cypress, JavaScript, Page Object Model (POM), Excel data via SheetJS, Cypress Cloud, Git/GitHub, Docker

These rules are mandatory. If a rule conflicts with a request in the chat, stop and ask the user before continuing.

---

## 1. Startup routine (do this BEFORE any task, every session)

Do these steps in order. Do not edit, create or delete any file until all are done.

1. **Show the folder structure first.**
   Run: `tree -a -I "node_modules|.git" -L 3` (if `tree` is missing: `find . -not -path "./node_modules/*" -not -path "./.git/*" -maxdepth 3`).
   Look at what exists before deciding where anything goes.
2. **Read every Markdown file.** At minimum:
   - `README.md`
   - everything in `documentation/` that ends in `.md` (for example `SetupDocker.md`, `Phase5-DataDriven.md`)
   - any other `*.md` in the project root
3. **Read the project documentation (read-only).**
   - `documentation/Test-Plan.docx`: scope, objectives, strategy, risks. (Read with `pandoc documentation/Test-Plan.docx -t markdown`.)
   - `documentation/Test-Cases.xlsx`: test case IDs, steps, expected results, automation status.
   - `documentation/RTM.xlsx`: requirement-to-test-case-to-script traceability.
   - `documentation/Defect-Report.xlsx`: logged defects.
   - Read the `.xlsx` files with a script (SheetJS in Node or openpyxl in Python). Do not open them in a way that can modify or save them.
   - Ignore Office lock files that start with `~$`.
4. **Check Git state.**
   Run `git status` and `git branch --show-current`. Tell the user the current branch name and whether the working tree is clean.
5. **Report back before editing.** Write a short summary: the folder layout, which documents you read, the current branch, and your plan for the task. Wait for the user's go-ahead if the task changes more than one file.

If a document is missing or cannot be read, say so. Do not guess its contents.

---

## 2. Git and branch rules (strict)

The user's other branches must never be changed.

- Work ONLY on the branch that is checked out when the session starts. Run `git branch --show-current` at the start and again before every commit. If it changed, stop and tell the user.
- NEVER run any of these: `git checkout <other-branch>`, `git switch <other-branch>`, `git merge`, `git rebase`, `git cherry-pick`, `git reset --hard`, `git branch -d/-D`, `git branch -m`, `git push --force` / `-f`, `git push` to any branch other than the current one, `git stash drop/clear`, `git clean -fd`, `git filter-branch`, `git config` changes, or edits inside `.git/`.
- Do NOT create a new branch unless the user asks. If one is needed, propose a name (for example `feature/phase5-data-driven`) and wait for approval.
- Do NOT commit or push unless the user explicitly asks. When asked, commit only the files you changed, with a clear message, on the current branch.
- Never touch `main`/`master` directly unless the user is currently on it and has told you to work there.
- Never discard or overwrite the user's uncommitted changes. If the working tree is not clean, stop and ask.
- Read-only Git commands are always allowed: `git status`, `git log`, `git diff`, `git branch --list`, `git show`.

---

## 3. Scope and structure rules

- Do NOT restructure the project, rename folders, or move existing files. Current layout:
  - `cypress/e2e/{auth,user-management,job-management,data-driven}/`
  - `cypress/pages/` (page objects), `cypress/support/` (commands, data-driven helpers, excel reader)
  - `test-data/` (Excel workbooks), `scripts/`, `documentation/`, `reports/`
- Change only the files needed for the task. Keep each change small and easy to review.
- Do NOT edit files in `documentation/` unless the user asks. They are submission documents.
- Do NOT modify `node_modules/`, `package-lock.json` or add dependencies without asking first. The approved SheetJS version is `xlsx@0.18.5`.
- Do NOT delete files. If a file looks unused, tell the user.
- Scope is the Admin module only: User Management, Job Titles, Pay Grades, Employment Status, Job Categories, Work Shifts, Access Control. Do NOT add PIM, Leave, Recruitment or Performance.

---

## 4. Coding rules

- JavaScript, 2-space indentation, single quotes, descriptive names, no dead code.
- Page Object Model: selectors live ONLY in `cypress/pages/`. Specs call page-object methods and contain assertions, not raw selectors.
- Take selectors from the real page. Do not guess them. Prefer stable attributes and visible text.
- No fixed `cy.wait(ms)`. Use Cypress retry-ability and `cy.intercept()` aliases.
- Tests must be independent: each test creates its own unique data and cleans up when feasible. Never delete records the test did not create.
- Name each test with its ID: `it('TC-ADM-018: ...')`. Add the requirement ID as a comment, for example `// REQ-JOB-003`.

## 5. Test data rules

- Test data comes from the Excel workbooks in `test-data/`, read through the existing Node tasks. Use `cy.eachExcelRow(file, sheet, callback, { filter })` or `cy.loadExcel(file, sheet)`. Do not hard-code business data in specs.
- Never rename or delete header names in row 1 of a workbook. To add data, add rows. Keep every cell formatted as Text.
- Placeholders: `<timestamp>` is replaced per row; `{{NAME}}` comes from `cypress.env.json`.
- Credentials and passwords go ONLY in `cypress.env.json`, which is git-ignored. Never write them in code, workbooks, logs or documents. Never print `row.Password`.
- Run `npm run data:verify:cases` after changing any workbook.

## 6. Accuracy and honesty rules

- Do NOT invent application behavior, expected results, test results, evidence or defect IDs.
- Where a document says "To be verified", first observe the real behavior on the demo, then write the assertion to match what you observed and note the date. If it cannot be verified, use `it.skip` with a TODO comment.
- Do NOT say a test passed unless you ran it and saw it pass. Show the real command and its real output.
- Do NOT record a defect until you have excluded these causes in order: wrong selector, wrong test data, timing, demo unavailable, misunderstanding of expected behavior.
- Keep ID formats: test cases `TC-ADM-nnn`; requirements `REQ-USER|JOB|PAY|EMP|CAT|SHIFT|ACCESS-nnn`.
- The OrangeHRM demo is shared and can reset. Depend only on the built-in admin account and the employee named in `EXISTING_EMPLOYEE`.

## 7. Verification before finishing

1. `npm run data:verify:cases` passes.
2. Run the affected spec: `npx cypress run --spec <path>`.
3. `git status` and `git diff --stat` show only the files you meant to change, on the original branch.
4. Report to the user: files changed, commands run, real results, anything you skipped or are unsure about.

## 8. When in doubt

Ask. Do not guess selectors, expected results, file locations, branch names or credentials. A short question is better than a wrong change.
