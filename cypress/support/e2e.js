// ***********************************************************
// This example support/e2e.js is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands'

// Custom commands for EBMC testing
Cypress.Commands.add('login', (username, password, role = 'patient') => {
  cy.visit('/system.ebmc.html')
  cy.get('#li_user').type(username)
  cy.get('#li_pass').type(password)
  cy.get('#li_role').select(role)
  cy.get('button').contains('Login').click()
})

Cypress.Commands.add('loginAdmin', (username = 'admin', password = 'admin') => {
  cy.visit('/admin.ebmc.html')
  cy.get('#li_user').type(username)
  cy.get('#li_pass').type(password)
  cy.get('button').contains('Login').click()
})

Cypress.Commands.add('clearLocalData', () => {
  cy.window().then((win) => {
    win.localStorage.clear()
    // Clear IndexedDB
    return new Promise((resolve) => {
      const deleteRequest = win.indexedDB.deleteDatabase('ebmc-offline')
      deleteRequest.onsuccess = () => resolve()
      deleteRequest.onerror = () => resolve()
    })
  })
})

Cypress.Commands.add('waitForAppLoad', () => {
  cy.get('#main', { timeout: 10000 }).should('be.visible')
})

// Handle uncaught exceptions
Cypress.on('uncaught:exception', (err, runnable) => {
  // returning false here prevents Cypress from failing the test
  if (err.message.includes('serviceWorker')) {
    return false
  }
  // Log the error but don't fail the test
  console.log('Uncaught exception:', err.message)
  return false
})