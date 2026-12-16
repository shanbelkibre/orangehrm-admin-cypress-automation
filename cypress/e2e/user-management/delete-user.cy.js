const UserPage = require('../../pages/UserPage');

describe('User Management - Delete User', () => {
  const userPage = new UserPage();

  let createdUsername = null;

  beforeEach(() => {
    createdUsername = null;
    cy.loginAsAdmin();
  });

  afterEach(() => {
    // TC-ADM-016 and TC-ADM-017 delete the user during the test; this is a safety
    // net in case the deletion assertion failed or the test was cut short.
    if (!createdUsername) return;
    userPage.deleteUserIfExists(createdUsername);
    createdUsername = null;
  });

  // REQ-ADM-006
  it('TC-ADM-016: deletes a user account after confirmation', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'ValidUsers',
      (row) => {
        createdUsername = row.Username;
        userPage.visit();
        userPage.createUser(row);
        userPage.deleteUser(row.Username);
        userPage.searchByUsername(row.Username);
        userPage.assertNoRecordsFound();
        createdUsername = null; // successfully deleted; afterEach has nothing to do
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-001' }
    );
  });

  // REQ-ADM-006, REQ-ADM-001, REQ-ADM-004, REQ-ADM-005
  it('TC-ADM-017: @smoke executes full user lifecycle (create, search, disable, delete)', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'ValidUsers',
      (row) => {
        createdUsername = row.Username;
        userPage.visit();
        userPage.createUser(row);

        userPage.searchByUsername(row.Username);
        userPage.assertUserInResults(row.Username, {
          role: row.Role,
          status: row.Status,
        });

        userPage.editUserStatus(row.Username, 'Disabled');
        userPage.searchByUsername(row.Username);
        userPage.assertUserInResults(row.Username, { status: 'Disabled' });

        userPage.deleteUser(row.Username);
        userPage.searchByUsername(row.Username);
        userPage.assertNoRecordsFound();
        createdUsername = null; // successfully deleted; afterEach has nothing to do
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-001' }
    );
  });
});
