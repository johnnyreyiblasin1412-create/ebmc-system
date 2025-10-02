describe('Doctor Workflow E2E Tests', () => {
  beforeEach(() => {
    cy.clearLocalData()
    cy.waitForAppLoad()
  })

  it('should allow doctor to create prescriptions', () => {
    cy.login('drjose', '123', 'doctor')

    // Verify doctor dashboard
    cy.contains('Doctor Dashboard').should('be.visible')
    cy.contains('Welcome, Dr. Jose Cruz').should('be.visible')

    // Navigate to create prescription
    cy.contains('Create Prescription').click()

    // Fill prescription form
    cy.get('#cp_patient_search').type('Juan D Dela Cruz')
    cy.get('#cp_med').type('Amoxicillin 500mg')
    cy.get('#cp_dosage').type('1 capsule')
    cy.get('#cp_freq').type('3')
    cy.get('#cp_days').type('7')
    cy.get('#cp_notes').type('Take after meals')
    cy.get('#cp_date').type('2025-10-01')

    // Save prescription
    cy.get('button').contains('Save').click()

    // Verify success
    cy.contains('Prescription created').should('be.visible')
  })

  it('should display doctor statistics', () => {
    cy.login('drjose', '123', 'doctor')

    // Check dashboard statistics
    cy.contains('My Prescriptions').should('be.visible')
    cy.contains('Patients').should('be.visible')

    // Should show numbers
    cy.get('.card').contains(/\d+/).should('exist')
  })

  it('should allow viewing prescription history', () => {
    cy.login('drjose', '123', 'doctor')

    // View prescriptions
    cy.contains('My Prescriptions').click()

    // Should show prescription list
    cy.get('.list').should('be.visible')

    // Check prescription details
    cy.get('.list li').first().within(() => {
      cy.contains('Juan D Dela Cruz').should('be.visible')
      cy.contains(/\d+ • \d+/).should('exist') // Required doses
    })
  })

  it('should allow patient profile viewing', () => {
    cy.login('drjose', '123', 'doctor')

    // Navigate to patients
    cy.contains('Patient Profiles').click()

    // Should show patient list
    cy.get('.list').should('be.visible')
    cy.contains('Juan D Dela Cruz').should('be.visible')

    // View patient details
    cy.contains('View').first().click()

    // Should show detailed profile
    cy.get('#modal').should('be.visible')
    cy.contains('Surname:').should('be.visible')
    cy.contains('Medical History:').should('be.visible')
  })

  it('should support doctor profile management', () => {
    cy.login('drjose', '123', 'doctor')

    cy.contains('My Profile').click()

    // Verify doctor-specific fields
    cy.contains('License No.:').should('be.visible')
    cy.contains('Position:').should('be.visible')

    // Edit profile
    cy.contains('Edit').click()
    cy.get('#df_address').clear().type('Updated Address')
    cy.contains('Save').click()
    cy.contains('Profile saved').should('be.visible')
  })

  it('should work with different doctor accounts', () => {
    // Test Dr. Liza
    cy.login('drliza', '123', 'doctor')
    cy.contains('Welcome, Dr. Liza Reyes').should('be.visible')
    cy.contains('Logout').click()
    cy.get('#modal').contains('Yes').click()

    // Test Dr. Mark
    cy.clearLocalData()
    cy.login('drmark', '123', 'doctor')
    cy.contains('Welcome, Dr. Mark Dizon').should('be.visible')
  })

  it('should handle prescription creation validation', () => {
    cy.login('drjose', '123', 'doctor')

    cy.contains('Create Prescription').click()

    // Try to save without required fields
    cy.get('button').contains('Save').click()

    // Should show validation error
    cy.contains('Complete required fields').should('be.visible')
  })

  it('should support offline prescription creation', () => {
    cy.login('drjose', '123', 'doctor')

    // Go offline
    cy.goOffline()

    // Create prescription offline
    cy.contains('Create Prescription').click()
    cy.get('#cp_patient_search').type('Maria R Santos')
    cy.get('#cp_med').type('Paracetamol 500mg')
    cy.get('#cp_dosage').type('1 tablet')
    cy.get('#cp_freq').type('3')
    cy.get('#cp_days').type('3')
    cy.get('#cp_date').type('2025-10-02')
    cy.get('button').contains('Save').click()

    // Should work offline
    cy.contains(/created offline/).should('be.visible')
  })

  it('should handle notifications for doctors', () => {
    cy.login('drjose', '123', 'doctor')

    // Check notification system
    cy.get('#notificationBell').should('be.visible').click()
    cy.get('#modal').should('be.visible')
  })

  it('should support prescription search and filtering', () => {
    cy.login('drjose', '123', 'doctor')

    cy.contains('My Prescriptions').click()

    // Test search functionality
    cy.get('#searchBox').type('Juan')
    cy.get('.list li').should('contain', 'Juan')

    // Clear search
    cy.get('#searchBox').clear()
    cy.get('.list li').should('have.length.greaterThan', 0)
  })
})