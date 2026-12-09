const UserPage = require('../../pages/UserPage');

function buildBoundaryPassword(targetLength) {
  const pools = ['QXKMVRZ', 'mvwkxpz', '7392846', '!@#$%^&'];
  let result = '';
  for (let i = 0; i < targetLength; i += 1) {
    const pool = pools[i % pools.length];
    result += pool[Math.floor(i / pools.length) % pool.length];
  }
  return result;
}

describe('User Management - Create User', () => {
  const userPage = new UserPage();

  beforeEach(() => {
    cy.loginAsAdmin();
  });

  // REQ-ADM-001
  it('TC-ADM-001: creates an ESS user with valid details', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'ValidUsers',
      (row) => {
        userPage.visit();
        userPage.createUser(row);
        userPage.searchByUsername(row.Username);
        userPage.assertUserInResults(row.Username, {
          role: row.Role,
          status: row.Status,
        });
        userPage.deleteUserIfExists(row.Username);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-001' }
    );
  });

  // REQ-ADM-001
  it('TC-ADM-002: creates an Admin user with valid details', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'ValidUsers',
      (row) => {
        userPage.visit();
        userPage.createUser(row);
        userPage.searchByUsername(row.Username);
        userPage.assertUserInResults(row.Username, {
          role: row.Role,
          status: row.Status,
        });
        userPage.deleteUserIfExists(row.Username);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-002' }
    );
  });

  // REQ-ADM-002
  it('TC-ADM-003: shows required validation messages when Add User form is submitted empty', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'InvalidUsers',
      (row) => {
        userPage.visit();
        userPage.clickAdd();
        userPage.fillUserForm(row);
        userPage.clickSave();
        // verified on 2026-12-09: Confirm Password shows "Passwords do not match" while the other 5 fields show "Required"
        userPage.assertEmptyFormErrors();
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-003' }
    );
  });

  // REQ-ADM-002
  it('TC-ADM-004: rejects submission when Username is empty', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'InvalidUsers',
      (row) => {
        userPage.visit();
        userPage.clickAdd();
        userPage.fillUserForm(row);
        userPage.clickSave();
        // verified on 2026-12-09: shows "Required" beneath Username only
        userPage.assertOnlyFieldError('Username', 'Required');
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-004' }
    );
  });

  // REQ-ADM-003
  it('TC-ADM-005: rejects a duplicate username', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'DuplicateUsers',
      (row) => {
        userPage.visit();
        userPage.createUser(row);
        userPage.clickAdd();
        userPage.fillUserForm(row);
        userPage.clickSave();
        // verified on 2026-12-09: duplicate username displays "Already exists"
        userPage.assertFieldError('Username', 'Already exists');
        userPage.clickCancel();
        userPage.searchByUsername(row.Username);
        userPage.assertRecordCountText('(1) Record Found');
        userPage.deleteUserIfExists(row.Username);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-005' && r.DuplicateVariant === 'Exact' }
    );
  });

  // TC-ADM-006 (REQ-ADM-003): Planned – Manual (case-variant duplicate username; not automated).

  // REQ-ADM-002
  it('TC-ADM-007: rejects mismatched Password and Confirm Password', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'InvalidUsers',
      (row) => {
        userPage.visit();
        userPage.clickAdd();
        userPage.fillUserForm(row);
        userPage.clickSave();
        // verified on 2026-12-09: Confirm Password shows "Passwords do not match"
        userPage.assertFieldError('Confirm Password', 'Passwords do not match');
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-007' }
    );
  });

  // REQ-ADM-002
  it('TC-ADM-008: validates password minimum-length boundary', () => {
    // verified on 2026-12-10 on OrangeHRM OS 5.9.1:
    // min_password_length=8 shows "Should have at least 8 characters" at 7 chars;
    // at 8 chars, default strong policy (Zxcvbn score >= 3) still rejects as "could be guessable";
    // 9+ chars with upper, lower, digit, and symbol is accepted.
    cy.eachExcelRow(
      'users.xlsx',
      'InvalidUsers',
      (row) => {
        const targetLength = Number(row.Notes.split(':').pop());
        const boundaryPassword = buildBoundaryPassword(targetLength);
        const testUser = { ...row, Password: boundaryPassword, ConfirmPassword: boundaryPassword };

        userPage.visit();
        userPage.clickAdd();
        userPage.fillUserForm(testUser);
        userPage.clickSave();
        userPage.assertFieldError('Password', 'Should have at least 8 characters');
        userPage.visit();
        userPage.searchByUsername(row.Username);
        userPage.assertNoRecordsFound();
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-008' }
    );

    cy.eachExcelRow(
      'users.xlsx',
      'ValidUsers',
      (row) => {
        const targetLength = Number(row.Notes.split(':').pop());
        const boundaryPassword = buildBoundaryPassword(targetLength);
        const testUser = { ...row, Password: boundaryPassword, ConfirmPassword: boundaryPassword };

        userPage.visit();
        if (targetLength === 8) {
          userPage.clickAdd();
          userPage.fillUserForm(testUser);
          userPage.clickSave();
          userPage.assertFieldError('Password', 'could be guessable');
          userPage.visit();
          userPage.searchByUsername(row.Username);
          userPage.assertNoRecordsFound();
        } else {
          userPage.createUser(testUser);
          userPage.searchByUsername(row.Username);
          userPage.assertUserInResults(row.Username, {
            role: row.Role,
            status: row.Status,
          });
          userPage.deleteUserIfExists(row.Username);
        }
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-008' }
    );
  });

  // REQ-ADM-002
  // TODO: Username length limits (MIN/MAX) are To be verified on the demo; no Excel rows in users.xlsx yet.
  it.skip('TC-ADM-009: validates username length boundaries', () => {});
});

