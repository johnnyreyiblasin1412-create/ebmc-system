// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

// Custom commands for EBMC application testing

Cypress.Commands.add('login', (username, password, role = 'patient') => {
  cy.visit('/system.ebmc.html')
  cy.get('#li_user').type(username)
  cy.get('#li_pass').type(password)
  cy.get('#li_role').select(role)
  cy.get('button').contains('Login').click()
  cy.waitForAppLoad()
})

Cypress.Commands.add('loginAdmin', (username = 'admin', password = 'admin') => {
  cy.visit('/admin.ebmc.html')
  cy.get('#li_user').type(username)
  cy.get('#li_pass').type(password)
  cy.get('button').contains('Login').click()
  cy.waitForAppLoad()
})

Cypress.Commands.add('clearLocalData', () => {
  cy.window().then((win) => {
    win.localStorage.clear()
    // Clear IndexedDB databases
    const dbs = ['ebmc-offline', 'ebmc-admin-offline']
    const promises = dbs.map(dbName => {
      return new Promise((resolve) => {
        const deleteRequest = win.indexedDB.deleteDatabase(dbName)
        deleteRequest.onsuccess = () => resolve()
        deleteRequest.onerror = () => resolve()
        deleteRequest.onblocked = () => resolve()
      })
    })
    return Promise.all(promises)
  })
})

Cypress.Commands.add('waitForAppLoad', () => {
  cy.get('#main', { timeout: 15000 }).should('be.visible')
})

Cypress.Commands.add('createPrescription', (prescriptionData) => {
  cy.contains('Create Prescription').click()
  cy.get('#cp_patient_search').type(prescriptionData.patient)
  cy.get('#cp_med').type(prescriptionData.medicine)
  cy.get('#cp_dosage').type(prescriptionData.dosage)
  cy.get('#cp_freq').type(prescriptionData.frequency)
  cy.get('#cp_days').type(prescriptionData.days)
  if (prescriptionData.notes) {
    cy.get('#cp_notes').type(prescriptionData.notes)
  }
  cy.get('#cp_date').type(prescriptionData.date)
  cy.get('button').contains('Save').click()
})

Cypress.Commands.add('logDose', () => {
  cy.get('button').contains('Log Dose').first().click()
})

Cypress.Commands.add('verifyPrescription', (index = 0) => {
  cy.get('button').contains('Verify').eq(index).click()
})

Cypress.Commands.add('goOffline', () => {
  cy.window().then((win) => {
    // Simulate going offline
    win.dispatchEvent(new Event('offline'))
  })
  cy.contains('🔴 Offline').should('be.visible')
})

Cypress.Commands.add('goOnline', () => {
  cy.window().then((win) => {
    // Simulate going online
    win.dispatchEvent(new Event('online'))
  })
  cy.contains('🟢 Online').should('be.visible')
})