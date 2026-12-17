const WorkShiftPage = require('../../pages/WorkShiftPage');

describe('Job Management - Work Shifts', () => {
  const workShiftPage = new WorkShiftPage();

  beforeEach(() => {
    cy.loginAsAdmin();
  });

  // REQ-ADM-012
  it('TC-ADM-043: creates a work shift with valid start and end times', () => {
    cy.eachExcelRow(
      'work-shifts.xlsx',
      'ValidShifts',
      (row) => {
        workShiftPage.visit();
        workShiftPage.createShift(row);
        // verified on 2026-12-09: OrangeHRM displays shift times in 12-hour hh:mm AM/PM format
        workShiftPage.assertShiftListed(row.ShiftName, row.FromTime, row.ToTime);
        workShiftPage.deleteShiftIfExists(row.ShiftName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-043' }
    );
  });

  // REQ-ADM-012
  it('TC-ADM-044: rejects an empty work shift name', () => {
    cy.eachExcelRow(
      'work-shifts.xlsx',
      'InvalidShifts',
      (row) => {
        workShiftPage.visit();
        workShiftPage.clickAdd();
        workShiftPage.fillShiftForm(row);
        workShiftPage.clickSave();
        // verified on 2026-12-09: shows "Required" beneath Shift Name
        workShiftPage.assertFieldError('Required');
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-044' && r.Scenario === 'EmptyName' }
    );
  });

  // REQ-ADM-012
  it('TC-ADM-045: rejects a work shift when end time is earlier than start time', () => {
    cy.eachExcelRow(
      'work-shifts.xlsx',
      'InvalidShifts',
      (row) => {
        workShiftPage.visit();
        workShiftPage.clickAdd();
        workShiftPage.fillShiftForm(row);
        workShiftPage.clickSave();
        // verified on 2026-12-09: shows "To time should be after from time"
        workShiftPage.assertFieldError('To time should be after from time');
        workShiftPage.visit();
        workShiftPage.assertShiftNotListed(row.ShiftName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-045' && r.Scenario === 'EndBeforeStart' }
    );
  });

  // REQ-ADM-012
  it('TC-ADM-046: rejects a work shift when end time equals start time', () => {
    cy.eachExcelRow(
      'work-shifts.xlsx',
      'InvalidShifts',
      (row) => {
        workShiftPage.visit();
        workShiftPage.clickAdd();
        workShiftPage.fillShiftForm(row);
        workShiftPage.clickSave();
        // verified on 2026-12-09: equal From/To time is rejected with "To time should be after from time"
        workShiftPage.assertFieldError('To time should be after from time');
        workShiftPage.visit();
        workShiftPage.assertShiftNotListed(row.ShiftName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-046' && r.Scenario === 'EndEqualsStart' }
    );
  });

  // REQ-ADM-012
  it('TC-ADM-047: creates a one-minute work shift (smallest valid range)', () => {
    cy.eachExcelRow(
      'work-shifts.xlsx',
      'ValidShifts',
      (row) => {
        workShiftPage.visit();
        workShiftPage.createShift(row);
        // verified on 2026-12-09: 1-minute shift (09:00 AM - 09:01 AM) is accepted
        workShiftPage.assertShiftListed(row.ShiftName, row.FromTime, row.ToTime);
        workShiftPage.deleteShiftIfExists(row.ShiftName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-047' }
    );
  });

  // REQ-ADM-012
  it('TC-ADM-048: edits a work shift start and end times and verifies persistence', () => {
    cy.eachExcelRow(
      'work-shifts.xlsx',
      'ValidShifts',
      (row) => {
        workShiftPage.visit();
        workShiftPage.createShift(row);
        workShiftPage.editShiftTimes(row.ShiftName, row.EditedFrom, row.EditedTo);
        cy.reload();
        workShiftPage.visit();
        workShiftPage.assertShiftListed(row.ShiftName, row.EditedFrom, row.EditedTo);
        workShiftPage.deleteShiftIfExists(row.ShiftName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-048' }
    );
  });

  // REQ-ADM-013
  it('TC-ADM-049: assigns an employee to a work shift and verifies persistence', () => {
    cy.eachExcelRow(
      'work-shifts.xlsx',
      'ValidShifts',
      (row) => {
        workShiftPage.visit();
        workShiftPage.createShift(row);
        workShiftPage.openShiftForEdit(row.ShiftName);
        workShiftPage.assertAssignedEmployee(row.AssignedEmployee);
        workShiftPage.deleteShiftIfExists(row.ShiftName);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-049' }
    );
  });

  // TC-ADM-050 (REQ-ADM-012): Planned – Manual (duplicate work shift name; do not automate).
});
