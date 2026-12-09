// Checks every workbook in /test-data without starting Cypress.
//   npm run data:verify
//   npm run data:verify:cases     (also cross-checks TestCaseIDs against ../Test-Cases.xlsx)
const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');
const { readSheet, listSheets, DATA_DIR } = require('../cypress/support/excel-reader');

const EXPECTED = {
  'users.xlsx': { ValidUsers: [], InvalidUsers: [], DuplicateUsers: ['DuplicateVariant'], SearchData: ['SearchUsername', 'ExpectedRecords'] },
  'job-titles.xlsx': { ValidTitles: ['JobTitle'], InvalidTitles: ['Scenario', 'JobTitle'] },
  'pay-grades.xlsx': { ValidGrades: ['PayGradeName', 'MinSalary', 'MaxSalary'], SalaryBoundaries: ['PayGradeName', 'MinSalary', 'MaxSalary'], InvalidSalaries: ['PayGradeName', 'MinSalary', 'MaxSalary'] },
  'employment-status.xlsx': { Statuses: ['Scenario', 'StatusName'] },
  'job-categories.xlsx': { Categories: ['Scenario', 'CategoryName'] },
  'work-shifts.xlsx': { ValidShifts: ['ShiftName', 'FromTime', 'ToTime'], InvalidShifts: ['Scenario', 'ShiftName', 'FromTime', 'ToTime'] },
};
const USERS_COLS = ['Role', 'EmployeeName', 'Username', 'Status', 'Password', 'ConfirmPassword'];
EXPECTED['users.xlsx'].ValidUsers = USERS_COLS; EXPECTED['users.xlsx'].InvalidUsers = USERS_COLS; EXPECTED['users.xlsx'].DuplicateUsers.push(...USERS_COLS);

let failures = 0;
const fail = (msg) => { failures += 1; console.log(`  FAIL  ${msg}`); };

const casesArg = process.argv.indexOf('--cases');
let caseInfo = null;
if (casesArg > -1) {
  const wb = XLSX.readFile(path.resolve(process.argv[casesArg + 1]));
  const rows = XLSX.utils.sheet_to_json(wb.Sheets['Test Cases'], { defval: '' });
  caseInfo = Object.fromEntries(rows.map((r) => [r['Test Case ID'], r]));
  console.log(`Loaded ${Object.keys(caseInfo).length} test cases from ${process.argv[casesArg + 1]}`);
}

const seenIds = new Set();
let totalRows = 0;
for (const [file, sheets] of Object.entries(EXPECTED)) {
  const present = listSheets(file);
  const missing = Object.keys(sheets).filter((s) => !present.includes(s));
  console.log(`${file}`);
  if (missing.length) fail(`${file}: missing worksheet(s) ${missing.join(', ')}`);
  for (const [sheet, extra] of Object.entries(sheets)) {
    if (!present.includes(sheet)) continue;
    try {
      const rows = readSheet({ file, sheet, requiredColumns: ['TestCaseID', 'ExpectedResult', ...extra], strict: false });
      totalRows += rows.length;
      console.log(`  ok    ${sheet.padEnd(18)} ${String(rows.length).padStart(2)} row(s)`);
      for (const r of rows) {
        if (!/^TC-ADM-\d{3}$/.test(r.TestCaseID)) fail(`${file}/${sheet} row ${r._row}: bad TestCaseID "${r.TestCaseID}"`);
        if (!r.ExpectedResult) fail(`${file}/${sheet} row ${r._row}: ExpectedResult is empty`);
        if (JSON.stringify(r).includes('<timestamp>')) fail(`${file}/${sheet} row ${r._row}: <timestamp> not replaced`);
        seenIds.add(r.TestCaseID);
        if (caseInfo) {
          const c = caseInfo[r.TestCaseID];
          if (!c) fail(`${file}/${sheet} row ${r._row}: ${r.TestCaseID} is not in Test-Cases.xlsx`);
        }
      }
    } catch (e) { fail(`${file}/${sheet}: ${e.message}`); }
  }
}
console.log(`\n${totalRows} data rows, ${seenIds.size} distinct test cases referenced.`);
if (caseInfo) {
  const auto = Object.values(caseInfo).filter((c) => /Automated/.test(c['Automation Status']));
  const noData = auto.filter((c) => !seenIds.has(c['Test Case ID'])).map((c) => c['Test Case ID']);
  console.log(`Automated cases with no row in the Excel data (they use fixed or shared data): ${noData.length ? noData.join(', ') : 'none'}`);
}
if (failures) { console.log(`\n${failures} problem(s) found.`); process.exit(1); }
console.log('All workbooks passed.');
