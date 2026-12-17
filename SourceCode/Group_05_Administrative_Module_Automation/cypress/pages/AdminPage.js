class AdminPage {
  get sidebarItems() {
    return cy.get('.oxd-main-menu-item', { timeout: 15000 });
  }

  get userDropdownTab() {
    return cy.get('.oxd-userdropdown-tab', { timeout: 15000 });
  }

  get toastContainer() {
    return cy.get('.oxd-toast', { timeout: 15000 });
  }

  get toastMessage() {
    return cy.get('.oxd-toast .oxd-text--toast-message', { timeout: 15000 });
  }

  get confirmDialog() {
    return cy.get('.oxd-dialog-sheet', { timeout: 10000 });
  }

  get addButton() {
    return cy.contains('button', 'Add', { timeout: 15000 });
  }

  get tableRows() {
    return cy.get('.oxd-table-card', { timeout: 15000 });
  }

  openAdminModule() {
    cy.get('.oxd-loading-spinner', { timeout: 20000 }).should('not.exist');
    this.sidebarItems.contains('Admin').click();
    cy.url({ timeout: 15000 }).should('include', '/admin/');
    cy.get('.oxd-loading-spinner', { timeout: 20000 }).should('not.exist');
  }

  ensureInAdminModule() {
    cy.url().then((url) => {
      if (!url.includes('/admin/')) {
        this.openAdminModule();
      }
    });
  }

  navigateToJobSubMenu(subMenuLabel) {
    this.ensureInAdminModule();
    cy.contains('.oxd-topbar-body-nav-tab', 'Job', { timeout: 15000 }).click();
    cy.contains('.oxd-dropdown-menu a', subMenuLabel, { timeout: 10000 }).click();
  }

  navigateToUsers() {
    this.ensureInAdminModule();
    cy.contains('.oxd-topbar-body-nav-tab', 'User Management', { timeout: 15000 }).click();
    cy.contains('.oxd-dropdown-menu a', 'Users', { timeout: 10000 }).click();
    cy.url({ timeout: 15000 }).should('include', '/admin/viewSystemUsers');
  }

  navigateToJobTitles() {
    this.navigateToJobSubMenu('Job Titles');
    cy.url({ timeout: 15000 }).should('include', '/admin/viewJobTitleList');
  }

  navigateToPayGrades() {
    this.navigateToJobSubMenu('Pay Grades');
    cy.url({ timeout: 15000 }).should('include', '/admin/viewPayGrades');
  }

  navigateToEmploymentStatus() {
    this.navigateToJobSubMenu('Employment Status');
    cy.url({ timeout: 15000 }).should('include', '/admin/employmentStatus');
  }

  navigateToJobCategories() {
    this.navigateToJobSubMenu('Job Categories');
    cy.url({ timeout: 15000 }).should('include', '/admin/jobCategory');
  }

  navigateToWorkShifts() {
    this.navigateToJobSubMenu('Work Shifts');
    cy.url({ timeout: 15000 }).should('include', '/admin/workShift');
  }

  visitDirect(path) {
    cy.visit(path, { failOnStatusCode: false });
  }

  logout() {
    this.userDropdownTab.click();
    cy.contains('.oxd-userdropdown-link', 'Logout', { timeout: 10000 }).click();
    cy.url({ timeout: 15000 }).should('include', '/auth/login');
  }

  confirmDelete() {
    // Vue <transition> on .oxd-overlay can stall in fade-enter-from (opacity: 0) in Chrome;
    // assert existence and click with force so cleanup is not blocked by the overlay opacity.
    this.confirmDialog.should('exist');
    this.confirmDialog
      .contains('button', 'Yes, Delete')
      .should('not.be.disabled')
      .click({ force: true });
  }

  assertSuccessToast(expectedMessage) {
    this.toastContainer.should('be.visible');
    if (expectedMessage) {
      this.toastMessage.should('contain.text', expectedMessage);
    }
  }

  assertAdminMenuVisible(shouldBeVisible = true) {
    if (shouldBeVisible) {
      this.sidebarItems.contains('Admin').should('be.visible');
    } else {
      this.sidebarItems.should('have.length.greaterThan', 0);
      cy.get('.oxd-main-menu-item:contains("Admin")').should('not.exist');
    }
  }

  assertListPageAccessible() {
    this.addButton.should('be.visible');
    cy.get('.oxd-table', { timeout: 25000 }).should('be.visible');
    cy.get('.oxd-table-loader', { timeout: 25000 }).should('not.exist');
    cy.get('.oxd-alert--error').should('not.exist');
  }

  assertAdminListNotDisplayed() {
    cy.get('.oxd-table-card').should('not.exist');
    cy.contains('button', 'Add').should('not.exist');
  }

  assertDirectUrlForbidden(path) {
    cy.request({ url: path, failOnStatusCode: false })
      .its('status')
      .should('eq', 403);
    this.visitDirect(path);
    this.assertAdminListNotDisplayed();
  }
}

module.exports = AdminPage;
