const LoginPage = require('../../pages/LoginPage');

describe('Authentication', () => {
  const loginPage = new LoginPage();

  it('logs in with valid Admin credentials', () => {
    loginPage.login(Cypress.env('ADMIN_USERNAME'), Cypress.env('ADMIN_PASSWORD'));
    loginPage.assertLoggedIn();
  });

  it('shows an error message with invalid credentials', () => {
    loginPage.login('InvalidUserXYZ', 'WrongPass123');
    loginPage.assertOnLoginPage();
    // verified on 2026-12-09: OrangeHRM displays "Invalid credentials"
    loginPage.assertLoginError('Invalid credentials');
  });
});
