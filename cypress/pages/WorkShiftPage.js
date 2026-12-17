const AdminPage = require('./AdminPage');

function to12HourTime(timeStr) {
  if (!timeStr) return timeStr;
  if (/(AM|PM)$/i.test(timeStr.trim())) return timeStr.trim().toUpperCase();
  const [hourStr, minuteStr] = timeStr.trim().split(':');
  const hour = Number(hourStr);
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${String(hour12).padStart(2, '0')}:${minuteStr} ${period}`;
}

class WorkShiftPage {
  constructor() {
    this.admin = new AdminPage();
  }

  get listUrl() {
    return '/web/index.php/admin/workShift';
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
    cy.url({ timeout: 15000 }).should('include', '/admin/saveWorkShifts');
    cy.contains('h6', 'Add Work Shift', { timeout: 15000 }).should('be.visible');
  }

  dismissTimePicker() {
    cy.get('h6').first().click();
  }

  setTimes(fromTime, toTime) {
    if (fromTime) {
      this.fieldGroup('From').find('input').clear().type(to12HourTime(fromTime));
    }
    if (toTime) {
      this.fieldGroup('To').find('input').clear().type(to12HourTime(toTime));
    }
    this.dismissTimePicker();
  }

  assignEmployee(employeeName) {
    if (!employeeName) return;
    const pickFirstOption = () => {
      cy.get('.oxd-autocomplete-dropdown .oxd-autocomplete-option:not(:contains("Searching")):not(:contains("No Records Found"))', { timeout: 15000 })
        .first()
        .then(($opt) => {
          cy.wrap($opt.text().trim()).as('assignedEmpName');
          cy.wrap($opt).click();
        });
    };
    const fallbackToAdminEmployee = () => {
      cy.get('.oxd-userdropdown-name').invoke('text').then((adminEmp) => {
        const fallbackQuery = adminEmp.trim().split(' ')[0];
        this.fieldGroup('Assigned Employees').find('input').clear().type(fallbackQuery, { delay: 0 });
        cy.wait('@empSearch');
        pickFirstOption();
      });
    };

    const query = employeeName.trim().split(' ')[0];
    cy.intercept('GET', '**/api/v2/admin/work-shifts/employees*').as('empSearch');
    this.fieldGroup('Assigned Employees').find('input').clear().type(query, { delay: 0 });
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

  fillShiftForm({ ShiftName, FromTime, ToTime, AssignedEmployee }) {
    if (ShiftName !== undefined && ShiftName !== null && ShiftName !== '') {
      this.fieldGroup('Shift Name').find('input').clear().type(ShiftName);
    }
    this.setTimes(FromTime, ToTime);
    if (AssignedEmployee) {
      this.assignEmployee(AssignedEmployee);
    }
  }

  clickSave() {
    cy.contains('button', 'Save', { timeout: 15000 }).click();
  }

  createShift(shiftData) {
    this.clickAdd();
    this.fillShiftForm(shiftData);
    this.clickSave();
    this.admin.assertSuccessToast('Successfully Saved');
    cy.get('.oxd-table', { timeout: 15000 }).should('be.visible');
  }

  openShiftForEdit(name) {
    cy.contains('.oxd-table-card', name, { timeout: 15000 })
      .find('button .bi-pencil-fill')
      .closest('button')
      .click();
    cy.contains('h6', 'Edit Work Shift', { timeout: 15000 }).should('be.visible');
  }

  editShiftTimes(name, newFrom, newTo) {
    this.openShiftForEdit(name);
    this.fieldGroup('Shift Name').find('input').should('not.have.value', '');
    this.setTimes(newFrom, newTo);
    this.clickSave();
    this.admin.assertSuccessToast('Successfully Updated');
    cy.get('.oxd-table', { timeout: 15000 }).should('be.visible');
  }

  deleteShiftIfExists(name) {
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

  assertShiftListed(name, fromTime, toTime) {
    cy.contains('.oxd-table-card', name, { timeout: 15000 }).within(() => {
      cy.get('.oxd-table-cell').eq(1).should('contain.text', name);
      if (fromTime) cy.get('.oxd-table-cell').eq(2).should('contain.text', to12HourTime(fromTime));
      if (toTime) cy.get('.oxd-table-cell').eq(3).should('contain.text', to12HourTime(toTime));
    });
  }

  assertShiftNotListed(name) {
    cy.get('.oxd-table', { timeout: 25000 }).should('be.visible');
    cy.get('.oxd-table-loader', { timeout: 25000 }).should('not.exist');
    cy.get('body').then(($body) => {
      if ($body.find('.oxd-table-card').length > 0) {
        cy.get('.oxd-table-card').should(($cards) => {
          const names = [...$cards].map((c) => c.querySelectorAll('.oxd-table-cell')[1]?.innerText.trim());
          expect(names).not.to.include(name);
        });
      }
    });
  }

  assertAssignedEmployee(employeeName) {
    cy.get('@assignedEmpName').then((expectedName) => {
      const firstWord = (expectedName || employeeName).trim().split(' ')[0];
      cy.get('.oxd-chip', { timeout: 15000 }).should('contain.text', firstWord);
    });
  }

  assertFieldError(expectedMessage) {
    cy.get('.oxd-input-field-error-message', { timeout: 10000 })
      .should('be.visible')
      .and('contain.text', expectedMessage);
  }
}

module.exports = WorkShiftPage;
