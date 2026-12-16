/**
 * TablePageHelper
 *
 * Shared table-interaction helpers used by page objects whose list pages
 * share the same OXD table structure (one name column at cell index 1,
 * standard pencil-edit and trash-delete buttons).
 *
 * Usage:
 *   const helper = new TablePageHelper();
 *   helper.assertListed('My Name');
 *   helper.assertNotListed('My Name');
 *   helper.assertSingleOccurrence('My Name');
 *   helper.deleteRowIfExists('My Name', admin);
 *
 * Page objects that use this helper keep all selectors and page-specific
 * methods in their own class and delegate only the common table assertions
 * and the shared delete-if-exists guard here.
 */
class TablePageHelper {
  /**
   * Assert that a name appears in the OXD table (cell index 1).
   * @param {string} name
   * @param {number} [timeout=15000]
   */
  assertListed(name, timeout = 15000) {
    cy.get('.oxd-table-card', { timeout }).should(($cards) => {
      const names = [...$cards].map((c) => c.querySelectorAll('.oxd-table-cell')[1]?.innerText.trim());
      expect(names).to.include(name);
    });
  }

  /**
   * Assert that a name does NOT appear in the OXD table.
   * Handles empty tables gracefully: when no rows exist the assertion passes
   * immediately because an empty table cannot contain the name.
   * @param {string} name
   * @param {number} [timeout=15000]
   * @param {number} [loaderTimeout=timeout]
   */
  assertNotListed(name, timeout = 15000, loaderTimeout = timeout) {
    cy.get('.oxd-table', { timeout }).should('be.visible');
    cy.get('.oxd-table-loader', { timeout: loaderTimeout }).should('not.exist');
    cy.get('body').then(($body) => {
      if ($body.find('.oxd-table-card').length > 0) {
        cy.get('.oxd-table-card', { timeout }).should(($cards) => {
          const names = [...$cards].map((c) => c.querySelectorAll('.oxd-table-cell')[1]?.innerText.trim());
          expect(names).not.to.include(name);
        });
      }
      // Empty table: record cannot be listed — assertion passes implicitly.
    });
  }

  /**
   * Assert exactly one row matches the given name (cell index 1).
   * @param {string} name
   * @param {number} [timeout=15000]
   */
  assertSingleOccurrence(name, timeout = 15000) {
    cy.get('.oxd-table-card', { timeout }).should(($cards) => {
      const matches = [...$cards].filter(
        (c) => c.querySelectorAll('.oxd-table-cell')[1]?.innerText.trim() === name
      );
      expect(matches).to.have.length(1);
    });
  }

  /**
   * Delete a row by name if it exists in the current table view.
   * Safe: does nothing when the row is not present, so calling this in
   * afterEach() after a failed test does not throw.
   *
   * The caller is responsible for navigating to the correct list page first.
   *
   * @param {string} name  - Text to match against the row
   * @param {object} admin - An AdminPage instance (provides confirmDelete / assertSuccessToast)
   */
  deleteRowIfExists(name, admin) {
    if (!name) return;
    cy.get('body').then(($body) => {
      if ($body.find(`.oxd-table-card:contains("${name}")`).length > 0) {
        cy.contains('.oxd-table-card', name)
          .find('button .bi-trash')
          .closest('button')
          .click();
        admin.confirmDelete();
        admin.assertSuccessToast('Successfully Deleted');
      }
    });
  }
}

module.exports = TablePageHelper;
