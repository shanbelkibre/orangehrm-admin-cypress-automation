const LoginPage = require('../../pages/LoginPage');
const AdminPage = require('../../pages/AdminPage');
const UserPage = require('../../pages/UserPage');

describe('User Management - Edit User', () => {
  const loginPage = new LoginPage();
  const adminPage = new AdminPage();
  const userPage = new UserPage();

  beforeEach(() => {
    loginPage.login(Cypress.env('ADMIN_USERNAME'), Cypress.env('ADMIN_PASSWORD'));
    loginPage.assertLoggedIn();
  });

  // REQ-ADM-005
  it('TC-ADM-013: disables an enabled user account', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'ValidUsers',
      (row) => {
        userPage.visit();
        userPage.createUser(row);
        // verified on 2026-12-09: Edit form allows changing Status to Disabled without re-entering Password
        userPage.editUserStatus(row.Username, 'Disabled');
        userPage.searchByUsername(row.Username);
        userPage.assertUserInResults(row.Username, { status: 'Disabled' });
        userPage.deleteUserIfExists(row.Username);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-001' }
    );
  });

  // REQ-ADM-005
  it('TC-ADM-014: prevents a disabled user from logging in', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'ValidUsers',
      (row) => {
        userPage.visit();
        userPage.createUser(row);
        userPage.editUserStatus(row.Username, 'Disabled');

        adminPage.logout();
        loginPage.login(row.Username, row.Password);
        loginPage.assertOnLoginPage();
        // verified on 2026-12-09: disabled account login displays "Account disabled"
        loginPage.assertLoginError('Account disabled');

        loginPage.login(Cypress.env('ADMIN_USERNAME'), Cypress.env('ADMIN_PASSWORD'));
        loginPage.assertLoggedIn();
        userPage.deleteUserIfExists(row.Username);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-001' }
    );
  });

  // REQ-ADM-005
  it('TC-ADM-015: re-enables a disabled user and verifies login succeeds', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'ValidUsers',
      (row) => {
        userPage.visit();
        userPage.createUser(row);
        userPage.editUserStatus(row.Username, 'Disabled');
        userPage.editUserStatus(row.Username, 'Enabled');
        userPage.searchByUsername(row.Username);
        userPage.assertUserInResults(row.Username, { status: 'Enabled' });

        adminPage.logout();
        loginPage.login(row.Username, row.Password);
        loginPage.assertLoggedIn();
        adminPage.assertAdminMenuVisible(false);

        adminPage.logout();
        loginPage.login(Cypress.env('ADMIN_USERNAME'), Cypress.env('ADMIN_PASSWORD'));
        loginPage.assertLoggedIn();
        userPage.deleteUserIfExists(row.Username);
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-001' }
    );
  });
});
