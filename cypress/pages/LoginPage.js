class LoginPage {
  get usernameInput() {
    return cy.get('input[name="username"]', { timeout: 20000 });
  }

  get passwordInput() {
    return cy.get('input[name="password"]');
  }

  get loginButton() {
    return cy.get('button[type="submit"]');
  }

  get errorBanner() {
    return cy.get('.oxd-alert-content-text', { timeout: 15000 });
  }

  visit() {
    cy.visit('/web/index.php/auth/login');
    this.usernameInput.should('be.visible');
  }

  enterUsername(username) {
    this.usernameInput.clear().type(username);
  }

  enterPassword(password) {
    this.passwordInput.clear().type(password, { log: false });
  }

  clickLogin() {
    this.loginButton.click();
  }

  login(username, password) {
    this.visit();
    this.enterUsername(username);
    this.enterPassword(password);
    this.clickLogin();
  }

  assertLoggedIn() {
    cy.url({ timeout: 20000 }).should('not.include', '/auth/login');
    cy.get('.oxd-userdropdown-tab', { timeout: 20000 }).should('be.visible');
  }

  assertOnLoginPage() {
    cy.url({ timeout: 15000 }).should('include', '/auth/login');
    this.usernameInput.should('be.visible');
  }

  assertLoginError(expectedMessage) {
    this.errorBanner.should('be.visible').and('contain.text', expectedMessage);
  }
}

module.exports = LoginPage;
