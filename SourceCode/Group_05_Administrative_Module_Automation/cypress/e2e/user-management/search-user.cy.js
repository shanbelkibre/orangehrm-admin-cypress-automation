const UserPage = require('../../pages/UserPage');

describe('User Management - Search User', () => {
  const userPage = new UserPage();

  let createdUsername = null;

  beforeEach(() => {
    createdUsername = null;
    cy.loginAsAdmin();
  });

  afterEach(() => {
    if (!createdUsername) return;
    userPage.deleteUserIfExists(createdUsername);
    createdUsername = null;
  });

  // REQ-ADM-004
  it('TC-ADM-010: searches for an existing user by username', () => {
    cy.loadExcel('users.xlsx', 'ValidUsers').then((validRows) => {
      const baseUser = validRows.find((r) => r.TestCaseID === 'TC-ADM-001');
      cy.eachExcelRow(
        'users.xlsx',
        'SearchData',
        (row) => {
          userPage.visit();
          if (row.CreateSetupUser === 'Yes') {
            createdUsername = row.SearchUsername;
            userPage.createUser({
              ...baseUser,
              Username: row.SearchUsername,
            });
          }
          userPage.searchByUsername(row.SearchUsername);
          // verified on 2026-12-09: OrangeHRM displays "(1) Record Found"
          userPage.assertRecordCountText('(1) Record Found');
          userPage.assertUserInResults(row.SearchUsername);
        },
        { filter: (r) => r.TestCaseID === 'TC-ADM-010' }
      );
    });
  });

  // REQ-ADM-004
  it('TC-ADM-011: shows No Records Found when searching for a non-existent user', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'SearchData',
      (row) => {
        userPage.visit();
        userPage.searchByUsername(row.SearchUsername);
        // verified on 2026-12-09: OrangeHRM displays "No Records Found" with zero rows
        userPage.assertNoRecordsFound();
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-011' }
    );
  });

  // REQ-ADM-004
  it('TC-ADM-012: filters users by User Role, Status, and Username then resets', () => {
    cy.loadExcel('users.xlsx', 'ValidUsers').then((validRows) => {
      const baseUser = validRows.find((r) => r.TestCaseID === 'TC-ADM-001');
      cy.eachExcelRow(
        'users.xlsx',
        'SearchData',
        (row) => {
          userPage.visit();
          if (row.CreateSetupUser === 'Yes') {
            createdUsername = row.SearchUsername;
            userPage.createUser({
              ...baseUser,
              Role: row.FilterRole || baseUser.Role,
              Status: row.FilterStatus || baseUser.Status,
              Username: row.SearchUsername,
            });
          }
          userPage.searchWithFilters({
            username: row.SearchUsername,
            role: row.FilterRole,
            status: row.FilterStatus,
          });
          userPage.assertAllRowsMatch({
            role: row.FilterRole,
            status: row.FilterStatus,
            expectedUsername: row.SearchUsername,
          });
          userPage.clickReset();
          userPage.assertFilterFieldsCleared();
        },
        { filter: (r) => r.TestCaseID === 'TC-ADM-012' }
      );
    });
  });
});
