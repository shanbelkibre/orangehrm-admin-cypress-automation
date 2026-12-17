const AdminPage = require('./AdminPage');

class UserPage {
  constructor() {
    this.admin = new AdminPage();
  }

  get listUrl() {
    return '/web/index.php/admin/viewSystemUsers';
  }

  get addButton() {
    return cy.contains('button', 'Add', { timeout: 15000 });
  }

  get saveButton() {
    return cy.contains('button', 'Save', { timeout: 15000 });
  }

  get cancelButton() {
    return cy.contains('button', 'Cancel', { timeout: 15000 });
  }

  get searchButton() {
    return cy.contains('button', 'Search', { timeout: 15000 });
  }

  get resetButton() {
    return cy.contains('button', 'Reset', { timeout: 15000 });
  }

  get recordCountSpan() {
    return cy.get('.orangehrm-horizontal-padding .oxd-text--span', { timeout: 15000 });
  }

  get tableRows() {
    return cy.get('.oxd-table-card', { timeout: 15000 });
  }

  fieldGroup(label) {
    return cy.contains('.oxd-input-group', label, { timeout: 15000 });
  }

  visit() {
    cy.visit(this.listUrl);
    cy.get('.oxd-table', { timeout: 25000 }).should('be.visible');
    cy.get('.oxd-table-loader', { timeout: 25000 }).should('not.exist');
  }

  clickAdd() {
    this.addButton.click();
    cy.url({ timeout: 15000 }).should('include', '/admin/saveSystemUser');
  }

  clickSave() {
    this.saveButton.click();
  }

  clickCancel() {
    this.cancelButton.click();
  }

  clickSearch() {
    cy.intercept('GET', '**/api/v2/admin/users*').as('searchUsers');
    this.searchButton.click();
    cy.wait('@searchUsers');
  }

  clickReset() {
    cy.intercept('GET', '**/api/v2/admin/users*').as('resetUsers');
    this.resetButton.click();
    cy.wait('@resetUsers');
  }

  selectDropdown(label, value) {
    if (!value) return;
    this.fieldGroup(label).find('.oxd-select-text').click();
    cy.get('.oxd-select-dropdown', { timeout: 10000 }).contains('.oxd-select-option', value).click();
  }

  selectEmployee(employeeName) {
    if (!employeeName) return;
    const pickFirstOption = () => {
      cy.get('.oxd-autocomplete-dropdown .oxd-autocomplete-option:not(:contains("Searching")):not(:contains("No Records Found"))', { timeout: 15000 })
        .first()
        .click();
    };
    const fallbackToAdminEmployee = () => {
      cy.get('.oxd-userdropdown-name').invoke('text').then((adminEmp) => {
        const fallbackQuery = adminEmp.trim().split(' ')[0];
        this.fieldGroup('Employee Name').find('input').clear().type(fallbackQuery, { delay: 0 });
        cy.wait('@empSearch');
        pickFirstOption();
      });
    };

    const query = employeeName.trim().split(' ')[0];
    cy.intercept('GET', '**/api/v2/pim/employees*').as('empSearch');
    this.fieldGroup('Employee Name').find('input').clear().type(query, { delay: 0 });
    cy.wait('@empSearch').then((inter) => {
      const count = inter.response && inter.response.body && Array.isArray(inter.response.body.data)
        ? inter.response.body.data.length
        : 0;
      if (count > 0) {
        cy.get('.oxd-autocomplete-dropdown', { timeout: 15000 })
          .should('not.contain.text', 'Searching')
          .then(($dd) => {
            if ($dd.text().includes('No Records Found')) {
              fallbackToAdminEmployee();
            } else {
              pickFirstOption();
            }
          });
      } else {
        fallbackToAdminEmployee();
      }
    });
  }

  typeUsername(username) {
    if (username === undefined || username === null || username === '') return;
    this.fieldGroup('Username').find('input').clear().type(username);
  }

  typePassword(password) {
    if (password === undefined || password === null || password === '') return;
    cy.contains('.oxd-input-group label', /^Password$/, { timeout: 15000 })
      .closest('.oxd-input-group')
      .find('input')
      .clear()
      .type(password, { log: false });
  }

  typeConfirmPassword(confirmPassword) {
    if (confirmPassword === undefined || confirmPassword === null || confirmPassword === '') return;
    this.fieldGroup('Confirm Password').find('input').clear().type(confirmPassword, { log: false });
  }

  fillUserForm({ Role, EmployeeName, Status, Username, Password, ConfirmPassword }) {
    this.selectDropdown('User Role', Role);
    this.selectEmployee(EmployeeName);
    this.selectDropdown('Status', Status);
    this.typeUsername(Username);
    this.typePassword(Password);
    this.typeConfirmPassword(ConfirmPassword);
  }

  createUser(userData) {
    this.clickAdd();
    this.fillUserForm(userData);
    cy.intercept('POST', '**/api/v2/admin/users').as('createUser');
    this.clickSave();
    cy.wait('@createUser').its('response.statusCode').should('eq', 200);
    this.admin.assertSuccessToast('Successfully Saved');
    cy.url({ timeout: 15000 }).should('include', '/admin/viewSystemUsers');
  }

  searchByUsername(username) {
    this.fieldGroup('Username').find('input').clear().type(username, { delay: 0 });
    this.clickSearch();
  }

  searchWithFilters({ username, role, status }) {
    if (role) this.selectDropdown('User Role', role);
    if (status) this.selectDropdown('Status', status);
    if (username) this.fieldGroup('Username').find('input').clear().type(username);
    this.clickSearch();
  }

  editUserStatus(username, newStatus) {
    this.searchByUsername(username);
    this.recordCountSpan.should('contain.text', '(1) Record Found');
    cy.contains('.oxd-table-card', username, { timeout: 10000 })
      .find('button .bi-pencil-fill')
      .closest('button')
      .click();
    cy.url({ timeout: 15000 }).should('include', '/admin/saveSystemUser');
    this.selectDropdown('Status', newStatus);
    cy.intercept('PUT', '**/api/v2/admin/users/*').as('updateUser');
    this.clickSave();
    cy.wait('@updateUser').its('response.statusCode').should('eq', 200);
    this.admin.assertSuccessToast('Successfully Updated');
    cy.url({ timeout: 15000 }).should('include', '/admin/viewSystemUsers');
  }

  deleteUser(username) {
    this.searchByUsername(username);
    this.recordCountSpan.should('contain.text', '(1) Record Found');
    cy.contains('.oxd-table-card', username, { timeout: 10000 })
      .find('button .bi-trash')
      .closest('button')
      .click();
    this.admin.confirmDialog.should('contain.text', 'Are you Sure?');
    cy.intercept('DELETE', '**/api/v2/admin/users').as('deleteUser');
    this.admin.confirmDelete();
    cy.wait('@deleteUser').its('response.statusCode').should('eq', 200);
    this.admin.assertSuccessToast('Successfully Deleted');
  }

  deleteUserIfExists(username) {
    if (!username || username === 'Admin') return;
    this.visit();
    this.searchByUsername(username);
    this.recordCountSpan
      .invoke('text')
      .should('match', /\(\d+\) Records? Found|No Records Found/);
    cy.get('body').then(($body) => {
      if ($body.find(`.oxd-table-card:contains("${username}")`).length > 0) {
        cy.contains('.oxd-table-card', username)
          .find('button .bi-trash')
          .closest('button')
          .click();
        cy.intercept('DELETE', '**/api/v2/admin/users').as('deleteCleanupUser');
        this.admin.confirmDelete();
        cy.wait('@deleteCleanupUser').its('response.statusCode').should('eq', 200);
        this.admin.assertSuccessToast('Successfully Deleted');
      }
    });
  }

  assertUserInResults(username, { role, status } = {}) {
    this.recordCountSpan.should('contain.text', '(1) Record Found');
    cy.contains('.oxd-table-card', username, { timeout: 10000 }).within(() => {
      cy.get('.oxd-table-cell').eq(1).should('contain.text', username);
      if (role) cy.get('.oxd-table-cell').eq(2).should('contain.text', role);
      if (status) cy.get('.oxd-table-cell').eq(4).should('contain.text', status);
    });
  }

  assertRecordCountText(expectedText) {
    this.recordCountSpan.should('contain.text', expectedText);
  }

  assertNoRecordsFound() {
    this.recordCountSpan.should('contain.text', 'No Records Found');
    cy.get('.oxd-table-card').should('not.exist');
  }

  assertAllRowsMatch({ role, status, expectedUsername }) {
    this.tableRows.should('have.length.greaterThan', 0);
    this.tableRows.each(($row) => {
      const cells = $row.find('.oxd-table-cell');
      if (role) expect(cells.eq(2).text().trim()).to.eq(role);
      if (status) expect(cells.eq(4).text().trim()).to.eq(status);
    });
    if (expectedUsername) {
      cy.get('.oxd-table-card').should('contain.text', expectedUsername);
    }
  }

  assertFilterFieldsCleared() {
    this.fieldGroup('Username').find('input').should('have.value', '');
    this.fieldGroup('User Role').find('.oxd-select-text-input').should('contain.text', '-- Select --');
    this.fieldGroup('Status').find('.oxd-select-text-input').should('contain.text', '-- Select --');
  }

  assertFieldError(label, expectedMessage) {
    const group = label === 'Password'
      ? cy.contains('.oxd-input-group label', /^Password$/, { timeout: 10000 }).closest('.oxd-input-group')
      : this.fieldGroup(label);
    const assertion = group.find('.oxd-input-field-error-message', { timeout: 10000 })
      .should('be.visible');
    if (label === 'Password') {
      assertion.and('not.contain.text', 'at least 5');
    }
    assertion.and('contain.text', expectedMessage);
  }

  assertOnlyFieldError(label, expectedMessage) {
    cy.get('.oxd-input-field-error-message', { timeout: 10000 }).should('have.length', 1);
    this.assertFieldError(label, expectedMessage);
  }

  assertEmptyFormErrors() {
    cy.get('.oxd-input-field-error-message', { timeout: 10000 }).should('have.length', 6);
    this.assertFieldError('User Role', 'Required');
    this.assertFieldError('Employee Name', 'Required');
    this.assertFieldError('Status', 'Required');
    this.assertFieldError('Username', 'Required');
    this.assertFieldError('Password', 'Required');
    this.assertFieldError('Confirm Password', 'Passwords do not match');
  }
}

module.exports = UserPage;
