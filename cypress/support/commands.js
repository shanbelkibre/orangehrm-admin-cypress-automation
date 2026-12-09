const LoginPage = require('../pages/LoginPage');

Cypress.Commands.add('loginAsAdmin', () => {
  const username = Cypress.env('ADMIN_USERNAME');
  const password = Cypress.env('ADMIN_PASSWORD');
  expect(username, 'ADMIN_USERNAME in cypress.env.json').to.be.a('string').and.not.be.empty;
  expect(password, 'ADMIN_PASSWORD in cypress.env.json').to.be.a('string').and.not.be.empty;

  cy.session(
    ['admin', username],
    () => {
      const loginPage = new LoginPage();
      loginPage.login(username, password);
      loginPage.assertLoggedIn();
    },
    {
      validate() {
        cy.request({
          url: '/web/index.php/api/v2/admin/users?limit=1',
          failOnStatusCode: false,
        })
          .its('status')
          .should('eq', 200);
      },
    }
  );
});
