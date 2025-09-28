import './commands'

// biar error JS dari demo site gak bikin test gagal
Cypress.on('uncaught:exception', () => false)
