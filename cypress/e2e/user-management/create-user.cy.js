const UserPage = require('../../pages/UserPage');

describe('User Management - Create User', () => {
  const userPage = new UserPage();

  // Track usernames created by the current test so afterEach can clean them up
  // even if a mid-test assertion fails.
  let createdUsernames = [];

  beforeEach(() => {
    cy.loginAsAdmin();
    createdUsernames = [];
  });

  afterEach(() => {
    // Idempotent: visit the user list once and delete every username registered
    // during this test. This runs even when the test itself failed mid-way.
    if (createdUsernames.length === 0) return;
    createdUsernames.forEach((username) => {
      userPage.deleteUserIfExists(username);
    });
  });

  // REQ-ADM-001
  it('TC-ADM-001: creates an ESS user with valid details', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'ValidUsers',
      (row) => {
        createdUsernames.push(row.Username);
        userPage.visit();
        userPage.createUser(row);
        userPage.searchByUsername(row.Username);
        userPage.assertUserInResults(row.Username, {
          role: row.Role,
          status: row.Status,
        });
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
        createdUsernames.push(row.Username);
        userPage.visit();
        userPage.createUser(row);
        userPage.searchByUsername(row.Username);
        userPage.assertUserInResults(row.Username, {
          role: row.Role,
          status: row.Status,
        });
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
        createdUsernames.push(row.Username);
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
    // Boundary passwords are stored in the BoundaryPassword column of the Excel workbook.
    cy.eachExcelRow(
      'users.xlsx',
      'InvalidUsers',
      (row) => {
        // BoundaryPassword column holds the exact 7-char password for the MIN-1 case.
        const testUser = { ...row, Password: row.BoundaryPassword, ConfirmPassword: row.BoundaryPassword };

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
        // BoundaryPassword column holds the exact 8-char (MIN) or 9-char (MIN+1) password.
        const testUser = { ...row, Password: row.BoundaryPassword, ConfirmPassword: row.BoundaryPassword };
        const targetLength = Number(row.Notes.split(':').pop());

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
          createdUsernames.push(row.Username);
          userPage.createUser(testUser);
          userPage.searchByUsername(row.Username);
          userPage.assertUserInResults(row.Username, {
            role: row.Role,
            status: row.Status,
          });
        }
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-008' }
    );
  });

  // REQ-ADM-002
  it('TC-ADM-009: validates username length boundaries', () => {
    // verified on 2026-12-10 on OrangeHRM OS 5.9.1:
    // Username enforces MIN=5 ("Should be at least 5 characters") and MAX=40 ("Should not exceed 40 characters").
    // Invalid boundary usernames (MIN-1=4 and MAX+1=41) are stored directly in the Username column.
    // Valid boundary usernames (MIN=5 and MAX=40) are stored in the BoundaryUsername column.
    cy.eachExcelRow(
      'users.xlsx',
      'InvalidUsers',
      (row) => {
        const targetLength = Number(row.Notes.split(':').pop());
        const expectedError = targetLength < 5
          ? 'Should be at least 5 characters'
          : 'Should not exceed 40 characters';

        if (targetLength > 40) {
          // verified on 2026-12-10: OrangeHRM SaveSystemUser.vue sends /api/v2/admin/validation/user-name
          // with >40 chars and does not catch the resulting HTTP 422 unhandled promise rejection
          cy.on('uncaught:exception', (err) => {
            if (/\[object Object\]|422|userName/i.test(err.message)) {
              return false;
            }
            return undefined;
          });
        }

        userPage.visit();
        userPage.clickAdd();
        userPage.fillUserForm(row);
        userPage.clickSave();
        userPage.assertFieldError('Username', expectedError);
        userPage.visit();
        userPage.searchByUsername(row.Username);
        userPage.assertNoRecordsFound();
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-009' }
    );

    cy.eachExcelRow(
      'users.xlsx',
      'ValidUsers',
      (row) => {
        // BoundaryUsername column holds the exact 5-char (MIN) or 40-char (MAX) username.
        const boundaryUsername = row.BoundaryUsername;
        const testUser = { ...row, Username: boundaryUsername };

        createdUsernames.push(boundaryUsername);
        // Pre-clean in case a prior failed run left this username behind.
        userPage.deleteUserIfExists(boundaryUsername);
        userPage.createUser(testUser);
        userPage.searchByUsername(boundaryUsername);
        userPage.assertUserInResults(boundaryUsername, {
          role: row.Role,
          status: row.Status,
        });
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-009' }
    );
  });
});
