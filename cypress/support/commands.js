// ***********************************************
// Custom commands for OrangeHRM Testing
// ***********************************************

// Custom command for login
Cypress.Commands.add('loginToOrangeHRM', (username = 'Admin', password = 'admin123') => {
  cy.visit('/web/index.php/auth/login')
  cy.get('[name="username"]').type(username)
  cy.get('[name="password"]').type(password)
  cy.get('[type="submit"]').click()
})

// Custom command to verify dashboard
Cypress.Commands.add('verifyDashboard', () => {
  cy.url().should('include', '/dashboard')
  cy.get('.oxd-topbar-header-breadcrumb-module').should('contain', 'Dashboard')
  cy.get('.oxd-userdropdown-name').should('be.visible')
})

// Custom command for logout
Cypress.Commands.add('logoutFromOrangeHRM', () => {
  cy.get('.oxd-userdropdown').click()
  cy.get('[role="menuitem"]').contains('Logout').click()
  cy.url().should('include', '/auth/login')
})