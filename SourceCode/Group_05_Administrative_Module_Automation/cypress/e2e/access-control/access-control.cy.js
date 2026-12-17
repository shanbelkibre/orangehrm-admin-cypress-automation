const LoginPage = require('../../pages/LoginPage');
const AdminPage = require('../../pages/AdminPage');
const UserPage = require('../../pages/UserPage');
const JobTitlePage = require('../../pages/JobTitlePage');
const PayGradePage = require('../../pages/PayGradePage');
const EmploymentStatusPage = require('../../pages/EmploymentStatusPage');
const JobCategoryPage = require('../../pages/JobCategoryPage');
const WorkShiftPage = require('../../pages/WorkShiftPage');

/**
 * Helper: wipe all browser storage then log in with the given credentials.
 * Calling this at the top of every test guarantees that no session from a
 * prior test (regardless of which role it used) can bleed through.
 */
function loginFresh(loginPage, username, password) {
  cy.clearAllCookies();
  cy.clearAllLocalStorage();
  cy.clearAllSessionStorage();
  loginPage.login(username, password);
  loginPage.assertLoggedIn();
}

describe('Access Control - Admin vs ESS', () => {
  const loginPage = new LoginPage();
  const adminPage = new AdminPage();
  const userPage = new UserPage();
  const jobPages = [
    new JobTitlePage(),
    new PayGradePage(),
    new EmploymentStatusPage(),
    new JobCategoryPage(),
    new WorkShiftPage(),
  ];
  let createdEssUser = false;

  before(() => {
    const essUsername = Cypress.env('ESS_USERNAME');
    const essPassword = Cypress.env('ESS_PASSWORD');
    const existingEmployee = Cypress.env('EXISTING_EMPLOYEE');

    // Start from a clean slate before the suite-level setup.
    cy.clearAllCookies();
    cy.clearAllLocalStorage();
    cy.clearAllSessionStorage();

    loginPage.login(Cypress.env('ADMIN_USERNAME'), Cypress.env('ADMIN_PASSWORD'));
    loginPage.assertLoggedIn();

    cy.request({
      url: `/web/index.php/api/v2/admin/users?username=${encodeURIComponent(essUsername)}`,
    }).then((resp) => {
      const exists = Array.isArray(resp.body?.data) && resp.body.data.length > 0;
      if (!exists) {
        userPage.visit();
        userPage.createUser({
          Role: 'ESS',
          EmployeeName: existingEmployee,
          Status: 'Enabled',
          Username: essUsername,
          Password: essPassword,
          ConfirmPassword: essPassword,
        });
        createdEssUser = true;
      }
    });

    // Clear storage after setup so the first test starts unauthenticated.
    cy.clearAllCookies();
    cy.clearAllLocalStorage();
    cy.clearAllSessionStorage();
  });

  after(() => {
    if (!createdEssUser) return;
    // Start clean so the teardown login is not confused by any leftover session.
    cy.clearAllCookies();
    cy.clearAllLocalStorage();
    cy.clearAllSessionStorage();
    loginPage.login(Cypress.env('ADMIN_USERNAME'), Cypress.env('ADMIN_PASSWORD'));
    loginPage.assertLoggedIn();
    userPage.deleteUserIfExists(Cypress.env('ESS_USERNAME'));
    // Leave storage cleared after teardown.
    cy.clearAllCookies();
    cy.clearAllLocalStorage();
    cy.clearAllSessionStorage();
  });

  // REQ-ADM-014
  it('TC-ADM-051: allows Admin role to open all six in-scope administrative pages', () => {
    loginFresh(loginPage, Cypress.env('ADMIN_USERNAME'), Cypress.env('ADMIN_PASSWORD'));

    adminPage.assertAdminMenuVisible(true);
    adminPage.navigateToUsers();
    adminPage.assertListPageAccessible();

    adminPage.navigateToJobTitles();
    adminPage.assertListPageAccessible();

    adminPage.navigateToPayGrades();
    adminPage.assertListPageAccessible();

    adminPage.navigateToEmploymentStatus();
    adminPage.assertListPageAccessible();

    adminPage.navigateToJobCategories();
    adminPage.assertListPageAccessible();

    adminPage.navigateToWorkShifts();
    adminPage.assertListPageAccessible();
  });

  // REQ-ADM-014
  it('TC-ADM-052: hides the Admin menu from an ESS user', () => {
    loginFresh(loginPage, Cypress.env('ESS_USERNAME'), Cypress.env('ESS_PASSWORD'));

    adminPage.assertAdminMenuVisible(false);
  });

  // REQ-ADM-014
  it('TC-ADM-053: restricts direct URL access to Users page for an ESS user', () => {
    loginFresh(loginPage, Cypress.env('ESS_USERNAME'), Cypress.env('ESS_PASSWORD'));

    // verified on 2026-12-09: OrangeHRM returns HTTP 403 and displays no Users table or Add button
    adminPage.assertDirectUrlForbidden(userPage.listUrl);
  });

  // REQ-ADM-014
  it('TC-ADM-054: restricts direct URL access to Job pages for an ESS user', () => {
    loginFresh(loginPage, Cypress.env('ESS_USERNAME'), Cypress.env('ESS_PASSWORD'));

    // verified on 2026-12-10 on OrangeHRM OS 5.9.1: all 5 Job pages return HTTP 403 for ESS with no table or Add button
    jobPages.forEach((page) => {
      adminPage.assertDirectUrlForbidden(page.listUrl);
    });
  });

  // REQ-ADM-014
  it('TC-ADM-055: redirects unauthenticated user attempting to open Users page to login', () => {
    // Fully unauthenticated: wipe everything before attempting the direct URL.
    cy.clearAllCookies();
    cy.clearAllLocalStorage();
    cy.clearAllSessionStorage();

    adminPage.visitDirect(userPage.listUrl);
    // verified on 2026-12-09: unauthenticated request redirects to /web/index.php/auth/login
    loginPage.assertOnLoginPage();
    adminPage.assertAdminListNotDisplayed();
  });
});
