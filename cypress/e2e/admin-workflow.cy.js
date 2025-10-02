describe('Admin Workflow E2E Tests', () => {
  beforeEach(() => {
    cy.clearLocalData()
    cy.waitForAppLoad()
  })

  it('should allow admin login and dashboard access', () => {
    cy.loginAdmin('admin', 'admin')

    // Verify admin dashboard
    cy.contains('Admin Dashboard').should('be.visible')
    cy.contains('Welcome, Administrator').should('be.visible')

    // Check dashboard statistics
    cy.contains('Total Users').should('be.visible')
    cy.contains('Prescriptions').should('be.visible')
    cy.contains('Audit Logs').should('be.visible')
  })

  it('should display system statistics', () => {
    cy.loginAdmin()

    // Verify statistics are numbers
    cy.get('.card').within(() => {
      cy.contains(/\d+/).should('exist') // Should contain numbers
    })
  })

  it('should allow user management', () => {
    cy.loginAdmin()

    cy.contains('Manage Users').click()

    // Should show user table
    cy.get('#userTable').should('be.visible')
    cy.contains('Juan D Dela Cruz').should('be.visible')
    cy.contains('Dr. Jose Cruz').should('be.visible')

    // Test search functionality
    cy.get('#searchBox').type('juan')
    cy.get('#userTable tbody tr').should('contain', 'Juan')
  })

  it('should support user editing', () => {
    cy.loginAdmin()

    cy.contains('Manage Users').click()

    // Click edit on first user
    cy.get('button').contains('Edit').first().click()

    // Should show edit form
    cy.get('#eu_username').should('be.visible')
    cy.get('#eu_fullname').should('be.visible')

    // Make a change
    cy.get('#eu_email').clear().type('updated@example.com')
    cy.contains('Save').click()

    // Should show success
    cy.contains('User updated').should('be.visible')
  })

  it('should allow adding new users', () => {
    cy.loginAdmin()

    cy.contains('Manage Users').click()
    cy.contains('Add User').click()

    // Fill new user form
    cy.get('#au_role').select('patient')
    cy.get('#au_username').type('newtestuser')
    cy.get('#au_password').type('testpass')
    cy.get('#au_fullname').type('New Test User')
    cy.get('#au_email').type('newtest@example.com')

    cy.contains('Save').click()

    // Should show success
    cy.contains('User added').should('be.visible')
  })

  it('should display prescription overview', () => {
    cy.loginAdmin()

    cy.contains('Prescriptions').click()

    // Should show prescription table
    cy.get('table').should('be.visible')
    cy.contains('Patient').should('be.visible')
    cy.contains('Doctor').should('be.visible')
    cy.contains('Medicine').should('be.visible')
  })

  it('should handle notification management', () => {
    cy.loginAdmin()

    cy.contains('Notifications').click()

    // Should show notifications table
    cy.get('table').should('be.visible')
    cy.contains('Message').should('be.visible')
    cy.contains('Time').should('be.visible')
  })

  it('should support broadcast messaging', () => {
    cy.loginAdmin()

    cy.contains('Send Broadcast').click()

    // Should show broadcast form
    cy.get('#broadcastMessage').should('be.visible')
    cy.get('#broadcastMessage').type('Test broadcast message')

    cy.contains('Send Broadcast').click()

    // Should show success
    cy.contains('Broadcast notification sent').should('be.visible')
  })

  it('should provide system settings management', () => {
    cy.loginAdmin()

    cy.contains('System Settings').click()

    // Should show settings form
    cy.get('#theme').should('be.visible')
    cy.get('#notifications').should('be.visible')
    cy.get('#timeout').should('be.visible')

    // Change a setting
    cy.get('#theme').select('dark')
    cy.contains('Save').click()

    // Should show success
    cy.contains('Settings saved').should('be.visible')
  })

  it('should allow data backup', () => {
    cy.loginAdmin()

    cy.contains('Data Backup').click()

    // Should trigger download (Cypress handles this)
    cy.contains('Backup downloaded').should('be.visible')
  })

  it('should generate reports', () => {
    cy.loginAdmin()

    cy.contains('Reports').click()

    // Should trigger report download
    cy.contains('Report downloaded').should('be.visible')
  })

  it('should display audit logs', () => {
    cy.loginAdmin()

    cy.contains('Audit Logs').click()

    // Should show logs table
    cy.get('table').should('be.visible')
    cy.contains('Timestamp').should('be.visible')
    cy.contains('Action').should('be.visible')
  })

  it('should navigate to main system', () => {
    cy.loginAdmin()

    cy.contains('Go to Main System').click()

    // Should navigate to system.ebmc.html
    cy.url().should('include', 'system.ebmc.html')
  })

  it('should handle admin logout', () => {
    cy.loginAdmin()

    cy.contains('Logout').click()

    // Should return to login
    cy.get('#li_user').should('be.visible')
  })

  it('should reject invalid admin credentials', () => {
    cy.visit('/admin.ebmc.html')

    cy.get('#li_user').type('wrong')
    cy.get('#li_pass').type('wrong')
    cy.get('button').contains('Login').click()

    // Should show error
    cy.contains('Invalid credentials').should('be.visible')
  })

  it('should work offline for read operations', () => {
    cy.loginAdmin()

    // Go offline
    cy.goOffline()

    // Try to view users (should work)
    cy.contains('Manage Users').click()
    cy.get('#userTable').should('be.visible')

    // Try to add user (might fail gracefully)
    cy.contains('Add User').click()
    cy.get('#au_username').type('offlineuser')
    cy.contains('Save').click()
    // Should handle offline gracefully
  })
})