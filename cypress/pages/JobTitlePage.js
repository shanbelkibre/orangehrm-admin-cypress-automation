const AdminPage = require('./AdminPage');

class JobTitlePage {
  constructor() {
    this.admin = new AdminPage();
  }

  get listUrl() {
    return '/web/index.php/admin/viewJobTitleList';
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
    cy.url({ timeout: 15000 }).should('include', '/admin/saveJobTitle');
  }

  fillForm(jobTitle, description) {
    if (jobTitle !== undefined && jobTitle !== null && jobTitle !== '') {
      this.fieldGroup('Job Title').find('input').clear().type(jobTitle);
    }
    if (description !== undefined && description !== null && description !== '') {
      this.fieldGroup('Job Description').find('textarea').clear().type(description);
    }
  }

  clickSave() {
    cy.contains('button', 'Save', { timeout: 15000 }).click();
  }

  clickCancel() {
    cy.contains('button', 'Cancel', { timeout: 15000 }).click();
  }

  createJobTitle(jobTitle, description) {
    this.clickAdd();
    this.fillForm(jobTitle, description);
    this.clickSave();
    this.admin.assertSuccessToast('Successfully Saved');
    cy.url({ timeout: 15000 }).should('include', '/admin/viewJobTitleList');
    cy.get('.oxd-table', { timeout: 15000 }).should('be.visible');
  }

  editJobTitle(oldTitle, newTitle) {
    cy.contains('.oxd-table-card', oldTitle, { timeout: 15000 })
      .find('button .bi-pencil-fill')
      .closest('button')
      .click();
    cy.url({ timeout: 15000 }).should('include', '/admin/saveJobTitle');
    this.fieldGroup('Job Title')
      .find('input')
      .should('not.have.value', '')
      .clear()
      .type(newTitle);
    this.clickSave();
    this.admin.assertSuccessToast('Successfully Updated');
    cy.url({ timeout: 15000 }).should('include', '/admin/viewJobTitleList');
  }

  deleteJobTitleIfExists(title) {
    if (!title) return;
    this.visit();
    cy.get('body').then(($body) => {
      if ($body.find(`.oxd-table-card:contains("${title}")`).length > 0) {
        cy.contains('.oxd-table-card', title)
          .find('button .bi-trash')
          .closest('button')
          .click();
        this.admin.confirmDelete();
        this.admin.assertSuccessToast('Successfully Deleted');
      }
    });
  }

  assertListed(title) {
    cy.get('.oxd-table-card', { timeout: 15000 }).should(($cards) => {
      const titles = [...$cards].map((c) => c.querySelectorAll('.oxd-table-cell')[1]?.innerText.trim());
      expect(titles).to.include(title);
    });
  }

  assertNotListed(title) {
    cy.get('.oxd-table', { timeout: 15000 }).should('be.visible');
    cy.get('body').then(($body) => {
      if ($body.find('.oxd-table-card').length > 0) {
        cy.get('.oxd-table-card', { timeout: 15000 }).should(($cards) => {
          const titles = [...$cards].map((c) => c.querySelectorAll('.oxd-table-cell')[1]?.innerText.trim());
          expect(titles).not.to.include(title);
        });
      } else {
        cy.get('.oxd-table').should('not.contain.text', title);
      }
    });
  }

  assertSingleOccurrence(title) {
    cy.get('.oxd-table-card', { timeout: 15000 }).should(($cards) => {
      const matches = [...$cards].filter((c) => c.querySelectorAll('.oxd-table-cell')[1]?.innerText.trim() === title);
      expect(matches).to.have.length(1);
    });
  }

  assertFieldError(label, expectedMessage) {
    this.fieldGroup(label)
      .find('.oxd-input-field-error-message', { timeout: 10000 })
      .should('be.visible')
      .and('contain.text', expectedMessage);
  }
}

module.exports = JobTitlePage;
