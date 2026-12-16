const AdminPage = require('./AdminPage');

class PayGradePage {
  constructor() {
    this.admin = new AdminPage();
  }

  get listUrl() {
    return '/web/index.php/admin/viewPayGrades';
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
    cy.url({ timeout: 15000 }).should('include', '/admin/payGrade');
  }

  fillName(name) {
    if (name !== undefined && name !== null && name !== '') {
      this.fieldGroup('Name').find('input').clear().type(name);
    }
  }

  clickSave() {
    cy.contains('button', 'Save', { timeout: 15000 }).click();
  }

  createPayGrade(name) {
    this.clickAdd();
    this.fillName(name);
    this.clickSave();
    cy.url({ timeout: 15000 }).should('match', /\/admin\/payGrade\/\d+/);
    cy.contains('h6', 'Currencies', { timeout: 15000 }).should('be.visible');
  }

  openPayGradeForEdit(name) {
    cy.contains('.oxd-table-card', name, { timeout: 15000 })
      .find('button .bi-pencil-fill')
      .closest('button')
      .click();
    cy.url({ timeout: 15000 }).should('match', /\/admin\/payGrade\/\d+/);
    cy.contains('h6', 'Edit Pay Grade', { timeout: 15000 }).should('be.visible');
  }

  editPayGradeName(oldName, newName) {
    this.openPayGradeForEdit(oldName);
    cy.contains('h6', 'Edit Pay Grade')
      .parent()
      .within(() => {
        cy.contains('.oxd-input-group', 'Name')
          .find('input')
          .should('not.have.value', '')
          .clear()
          .type(newName);
        cy.contains('button', 'Save').click();
      });
    this.admin.assertSuccessToast('Successfully Updated');
  }

  openAddCurrency() {
    cy.contains('h6', 'Currencies', { timeout: 15000 })
      .closest('.orangehrm-paper-container')
      .contains('button', 'Add')
      .click();
    cy.contains('h6', 'Add Currency', { timeout: 15000 }).should('be.visible');
  }

  selectCurrency(currencyLabel) {
    cy.contains('h6', 'Add Currency')
      .parent()
      .within(() => {
        cy.get('.oxd-select-text').click();
      });
    cy.get('.oxd-select-dropdown', { timeout: 10000 })
      .contains('.oxd-select-option', currencyLabel)
      .click();
  }

  fillCurrencySalaries(minSalary, maxSalary) {
    cy.contains('h6', 'Add Currency')
      .parent()
      .within(() => {
        cy.contains('.oxd-input-group', 'Minimum Salary')
          .find('input')
          .clear()
          .type(String(minSalary));
        cy.contains('.oxd-input-group', 'Maximum Salary')
          .find('input')
          .clear()
          .type(String(maxSalary));
        cy.contains('button', 'Save').click();
      });
  }

  addCurrency(currencyLabel, minSalary, maxSalary) {
    this.openAddCurrency();
    this.selectCurrency(currencyLabel);
    this.fillCurrencySalaries(minSalary, maxSalary);
  }

  deletePayGradeIfExists(name) {
    if (!name) return;
    this.visit();
    cy.get('body').then(($body) => {
      if ($body.find(`.oxd-table-card:contains("${name}")`).length > 0) {
        cy.contains('.oxd-table-card', name)
          .find('button .bi-trash')
          .closest('button')
          .click();
        this.admin.confirmDelete();
        this.admin.assertSuccessToast('Successfully Deleted');
      }
    });
  }

  assertListed(name) {
    cy.get('.oxd-table-loader', { timeout: 25000 }).should('not.exist');
    cy.get('.oxd-table-card', { timeout: 25000 }).should(($cards) => {
      const names = [...$cards].map((c) => c.querySelectorAll('.oxd-table-cell')[1]?.innerText.trim());
      expect(names).to.include(name);
    });
  }

  assertNotListed(name) {
    cy.get('.oxd-table', { timeout: 25000 }).should('be.visible');
    cy.get('.oxd-table-loader', { timeout: 25000 }).should('not.exist');
    cy.get('body').then(($body) => {
      if ($body.find('.oxd-table-card').length > 0) {
        cy.get('.oxd-table-card', { timeout: 25000 }).should(($cards) => {
          const names = [...$cards].map((c) => c.querySelectorAll('.oxd-table-cell')[1]?.innerText.trim());
          expect(names).not.to.include(name);
        });
      }
      // If no rows exist the record is definitively not listed; no further assertion needed.
    });
  }

  assertCurrencyListed(currencyLabel, minSalary, maxSalary) {
    const displayCurrency = currencyLabel.includes(' - ')
      ? currencyLabel.split(' - ').slice(1).join(' - ')
      : currencyLabel;
    const formatAmount = (val) =>
      Number(val).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

    cy.contains('.oxd-table-card', displayCurrency, { timeout: 15000 }).within(() => {
      cy.get('.oxd-table-cell').eq(1).should('contain.text', displayCurrency);
      cy.get('.oxd-table-cell').eq(2).should('contain.text', formatAmount(minSalary));
      cy.get('.oxd-table-cell').eq(3).should('contain.text', formatAmount(maxSalary));
    });
  }

  assertCurrencyTableEmpty() {
    cy.contains('h6', 'Currencies')
      .closest('.orangehrm-paper-container')
      .find('.oxd-table-card')
      .should('not.exist');
  }

  assertFieldError(expectedMessage) {
    cy.get('.oxd-input-field-error-message', { timeout: 10000 })
      .should('be.visible')
      .and('contain.text', expectedMessage);
  }
}

module.exports = PayGradePage;
