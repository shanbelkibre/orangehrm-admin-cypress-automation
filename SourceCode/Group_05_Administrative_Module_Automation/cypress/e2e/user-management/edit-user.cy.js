const LoginPage = require('../../pages/LoginPage');
const AdminPage = require('../../pages/AdminPage');
const UserPage = require('../../pages/UserPage');

describe('User Management - Edit User', () => {
  const loginPage = new LoginPage();
  const adminPage = new AdminPage();
  const userPage = new UserPage();

  let createdUsername = null;

  beforeEach(() => {
    createdUsername = null;
    loginPage.login(Cypress.env('ADMIN_USERNAME'), Cypress.env('ADMIN_PASSWORD'));
    loginPage.assertLoggedIn();
  });

  afterEach(() => {
    // Runs even when the test fails. If the test created a user, clean it up.
    // Re-authenticate as Admin in case the test logged out.
    if (!createdUsername) return;
    cy.url().then((url) => {
      if (url.includes('/auth/login')) {
        loginPage.login(Cypress.env('ADMIN_USERNAME'), Cypress.env('ADMIN_PASSWORD'));
        loginPage.assertLoggedIn();
      }
    });
    userPage.deleteUserIfExists(createdUsername);
    createdUsername = null;
  });

  // REQ-ADM-005
  it('TC-ADM-013: disables an enabled user account', () => {
    cy.eachExcelRow(
      'users.xlsx',
      'ValidUsers',
      (row) => {
        createdUsername = row.Username;
        userPage.visit();
        userPage.createUser(row);
        // verified on 2026-12-09: Edit form allows changing Status to Disabled without re-entering Password
        userPage.editUserStatus(row.Username, 'Disabled');
        userPage.searchByUsername(row.Username);
        userPage.assertUserInResults(row.Username, { status: 'Disabled' });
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
        createdUsername = row.Username;
        userPage.visit();
        userPage.createUser(row);
        userPage.editUserStatus(row.Username, 'Disabled');

        adminPage.logout();
        loginPage.login(row.Username, row.Password);
        loginPage.assertOnLoginPage();
        // verified on 2026-12-09: disabled account login displays "Account disabled"
        loginPage.assertLoginError('Account disabled');

        // Re-authenticate as Admin before afterEach cleanup runs.
        loginPage.login(Cypress.env('ADMIN_USERNAME'), Cypress.env('ADMIN_PASSWORD'));
        loginPage.assertLoggedIn();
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
        createdUsername = row.Username;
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

        // Re-authenticate as Admin before afterEach cleanup runs.
        adminPage.logout();
        loginPage.login(Cypress.env('ADMIN_USERNAME'), Cypress.env('ADMIN_PASSWORD'));
        loginPage.assertLoggedIn();
      },
      { filter: (r) => r.TestCaseID === 'TC-ADM-001' }
    );
  });
});
