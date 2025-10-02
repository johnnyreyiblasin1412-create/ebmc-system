describe('Patient Workflow E2E Tests', () => {
  beforeEach(() => {
    cy.clearLocalData()
    cy.waitForAppLoad()
  })

  it('should complete full patient prescription journey', () => {
    // Login as patient
    cy.login('juan', '123', 'patient')

    // Verify dashboard loads
    cy.contains('Patient Dashboard').should('be.visible')
    cy.contains('Welcome, Juan D Dela Cruz').should('be.visible')

    // Check prescriptions exist
    cy.contains('My Prescriptions').click()
    cy.get('.list').should('be.visible')

    // Log a dose
    cy.logDose()
    cy.contains('Dose logged').should('be.visible')

    // Set a reminder
    cy.get('button').contains('Set Reminder').first().click()
    cy.get('input[type="time"]').type('14:00')
    cy.contains('Reminder set').should('be.visible')

    // Check profile
    cy.contains('My Profile').click()
    cy.contains('Juan D Dela Cruz').should('be.visible')
    cy.contains('O+').should('be.visible') // Blood type

    // Edit profile
    cy.contains('Edit').click()
    cy.get('#pf_email').clear().type('juan.updated@example.com')
    cy.contains('Save').click()
    cy.contains('Profile saved').should('be.visible')
  })

  it('should work completely offline', () => {
    // Login online first
    cy.login('juan', '123', 'patient')

    // Go offline
    cy.goOffline()

    // Verify offline mode
    cy.contains('🔴 Offline').should('be.visible')
    cy.contains('Using offline data').should('be.visible')

    // Try to log dose offline
    cy.contains('My Prescriptions').click()
    cy.logDose()
    cy.contains(/Dose logged/).should('be.visible')

    // Check that data persists
    cy.reload()
    cy.waitForAppLoad()
    cy.login('juan', '123', 'patient')
    cy.contains('My Prescriptions').click()
    // Should still show logged doses
  })

  it('should handle prescription progress tracking', () => {
    cy.login('juan', '123', 'patient')

    // Check prescription progress
    cy.contains('My Prescriptions').click()

    // Look for progress indicators
    cy.get('.list li').first().within(() => {
      // Should show progress bar or dose count
      cy.contains(/\d+ of \d+/).should('exist')
    })
  })

  it('should allow profile management', () => {
    cy.login('juan', '123', 'patient')

    cy.contains('My Profile').click()

    // Verify profile information displays
    cy.contains('Surname:').should('be.visible')
    cy.contains('First Name:').should('be.visible')
    cy.contains('Contact:').should('be.visible')
    cy.contains('Address:').should('be.visible')

    // Test vital signs display
    cy.contains('Height:').should('be.visible')
    cy.contains('Weight:').should('be.visible')
    cy.contains('Blood Pressure:').should('be.visible')
  })

  it('should handle notifications', () => {
    cy.login('juan', '123', 'patient')

    // Check notification bell
    cy.get('#notificationBell').should('be.visible').click()

    // Should show notification modal or indicate no notifications
    cy.get('#modal').should('be.visible')
  })

  it('should support logout functionality', () => {
    cy.login('juan', '123', 'patient')

    // Logout
    cy.contains('Logout').click()

    // Should confirm logout
    cy.get('#modal').should('be.visible')
    cy.contains('Yes').click()

    // Should return to login screen
    cy.get('#li_user').should('be.visible')
  })

  it('should handle invalid login attempts', () => {
    cy.visit('/system.ebmc.html')

    // Try invalid login
    cy.get('#li_user').type('invalid')
    cy.get('#li_pass').type('invalid')
    cy.get('#li_role').select('patient')
    cy.get('button').contains('Login').click()

    // Should show error
    cy.contains('Invalid credentials').should('be.visible')
  })

  it('should work with different patient accounts', () => {
    // Test Maria's account
    cy.login('maria', '123', 'patient')
    cy.contains('Welcome, Maria R Santos').should('be.visible')

    // Test Pedro's account
    cy.clearLocalData()
    cy.login('pedro', '123', 'patient')
    cy.contains('Welcome, Pedro A Ramos').should('be.visible')
  })
})