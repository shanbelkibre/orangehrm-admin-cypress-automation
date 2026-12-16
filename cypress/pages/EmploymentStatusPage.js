const AdminPage = require('./AdminPage');
const TablePageHelper = require('./TablePageHelper');

class EmploymentStatusPage {
  constructor() {
    this.admin = new AdminPage();
    this._table = new TablePageHelper();
  }

  get listUrl() {
    return '/web/index.php/admin/employmentStatus';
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
    this.admin.addButton.click();
    cy.url({ timeout: 15000 }).should('include', '/admin/saveEmploymentStatus');
  }

  fillName(name) {
    if (name !== undefined && name !== null && name !== '') {
      this.fieldGroup('Name').find('input').clear().type(name);
    }
  }

  clickSave() {
    cy.contains('button', 'Save', { timeout: 15000 }).click();
  }

  clickCancel() {
    cy.contains('button', 'Cancel', { timeout: 15000 }).click();
  }

  createStatus(name) {
    this.clickAdd();
    this.fillName(name);
    this.clickSave();
    this.admin.assertSuccessToast('Successfully Saved');
    cy.url({ timeout: 15000 }).should('include', '/admin/employmentStatus');
    cy.get('.oxd-table', { timeout: 15000 }).should('be.visible');
  }

  editStatus(oldName, newName) {
    cy.contains('.oxd-table-card', oldName, { timeout: 15000 })
      .find('button .bi-pencil-fill')
      .closest('button')
      .click();
    cy.url({ timeout: 15000 }).should('include', '/admin/saveEmploymentStatus');
    this.fieldGroup('Name')
      .find('input')
      .should('not.have.value', '')
      .clear()
      .type(newName);
    this.clickSave();
    this.admin.assertSuccessToast('Successfully Updated');
    cy.url({ timeout: 15000 }).should('include', '/admin/employmentStatus');
  }

  deleteStatusIfExists(name) {
    if (!name) return;
    this.visit();
    this._table.deleteRowIfExists(name, this.admin);
  }

  assertListed(name) {
    this._table.assertListed(name);
  }

  assertNotListed(name) {
    this._table.assertNotListed(name, 15000, 15000);
  }

  assertSingleOccurrence(name) {
    this._table.assertSingleOccurrence(name);
  }

  assertFieldError(expectedMessage) {
    this.fieldGroup('Name')
      .find('.oxd-input-field-error-message', { timeout: 10000 })
      .should('be.visible')
      .and('contain.text', expectedMessage);
  }
}

module.exports = EmploymentStatusPage;
