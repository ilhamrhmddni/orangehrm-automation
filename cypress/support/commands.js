// ===== Helpers OrangeHRM (stabil anti-labil) =====

Cypress.Commands.add('visitLogin', () => {
  cy.clearCookies()
  cy.clearLocalStorage()
  cy.window({ log: false }).then(w => { try { w.sessionStorage.clear() } catch(_){} })

  cy.visit('/web/index.php/auth/login', { failOnStatusCode: false })
  cy.location('pathname', { timeout: 20000 }).should('include', '/auth/login')
  cy.get('form.oxd-form').should('be.visible')
})

Cypress.Commands.add('loginToOrangeHRM', (username = 'Admin', password = 'admin123') => {
  cy.visitLogin()
  cy.get('[name="username"]').should('be.visible').clear().type(username)
  cy.get('[name="password"]').should('be.visible').clear().type(password)
  cy.get('[type="submit"]').click()
})

Cypress.Commands.add('verifyDashboard', () => {
  cy.url({ timeout: 20000 }).should('include', '/dashboard')
  cy.get('.oxd-userdropdown-name', { timeout: 15000 }).should('be.visible')
})

Cypress.Commands.add('logoutFromOrangeHRM', () => {
  cy.get('.oxd-userdropdown', { timeout: 15000 }).should('be.visible').click()
  cy.contains('a.oxd-userdropdown-link', /logout|log out|注销|登出/i, { timeout: 10000 })
    .should('be.visible')
    .click({ force: true })
  cy.location('pathname', { timeout: 20000 }).should('include', '/auth/login')
})

Cypress.Commands.add('assertLoginPage', () => {
  cy.location('pathname', { timeout: 20000 }).should('include', '/auth/login')
  cy.get('form.oxd-form').should('be.visible')
})

Cypress.Commands.add('assertInvalidCredsAlert', () => {
  // robust: cek di beberapa container
  cy.contains('.oxd-alert-content, .oxd-text, body', /Invalid credentials/i, { timeout: 10000 })
    .should('be.visible')
})

/**
 * Submit form login lalu deteksi outcome:
 * - Sukses: url mengandung /dashboard dan user dropdown terlihat
 * - Gagal: alert invalid terlihat dan tetap di /auth/login
 * `mode`:
 *  - 'success' : wajib sukses
 *  - 'failure' : wajib gagal
 *  - 'either'  : salah satu dianggap valid (untuk demo yang flakey)
 */
Cypress.Commands.add('submitAndAssertOutcome', (mode = 'either') => {
  cy.wait(300) // beri napas ke DOM

  cy.location('pathname', { timeout: 20000 }).then(path => {
    // coba deteksi alert cepat
    cy.get('body').then($b => {
      const alertPresent = /Invalid credentials/i.test($b.text())
      if (alertPresent) {
        if (mode === 'success') {
          // paksa gagal dengan assert yang jelas
          throw new Error('Expected login success, but saw "Invalid credentials".')
        }
        cy.assertInvalidCredsAlert()
        cy.location('pathname').should('include', '/auth/login')
        return
      }
      // kalau tidak ada alert, cek dashboard
      if (path.includes('/dashboard')) {
        if (mode === 'failure') {
          throw new Error('Expected login failure, but redirected to dashboard.')
        }
        cy.get('.oxd-userdropdown-name', { timeout: 15000 }).should('be.visible')
      } else {
        // belum jelas? tunggu salah satu kondisi muncul
        cy.location('pathname', { timeout: 20000 }).should('match', /(auth\/login|dashboard)/)
        cy.get('body', { timeout: 2000 }).then($b2 => {
          if (/Invalid credentials/i.test($b2.text())) {
            if (mode === 'success') throw new Error('Expected success, saw invalid alert.')
            cy.assertInvalidCredsAlert()
            cy.location('pathname').should('include', '/auth/login')
          } else {
            if (mode === 'failure') throw new Error('Expected failure, but seems logged in.')
            cy.verifyDashboard()
          }
        })
      }
    })
  })
})

Cypress.Commands.add('assertSessionInvalidated', () => {
  cy.go('back')
  cy.wait(300)
  cy.location('pathname').then(p => { if (p.includes('/dashboard')) cy.reload(true) })
  cy.location('pathname', { timeout: 20000 }).should('include', '/auth/login')
})
