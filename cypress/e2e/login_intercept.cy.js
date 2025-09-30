/// <reference types="cypress" />

// baseUrl harus: https://opensource-demo.orangehrmlive.com (di cypress.config.js)

const UI = {
  user: 'input[name="username"]',
  pass: 'input[name="password"]',
  submit: 'button[type="submit"]',
  // elemen breadcrumb module di header; teks-nya berubah sesuai bahasa, jadi jangan diassert text-nya
  dashH6: 'h6.oxd-text.oxd-text--h6.oxd-topbar-header-breadcrumb-module'
};

function visitLogin() {
  cy.visit('/web/index.php/auth/login');
  cy.get(UI.user).should('be.visible');
  cy.get(UI.pass).should('be.visible');
  cy.get(UI.submit).should('be.visible');
}

function doLogin() {
  cy.get(UI.user).clear().type('Admin');
  // pakai log:false biar nggak spam log; perintah tetap dieksekusi walau tidak muncul di Command Log
  cy.get(UI.pass).clear().type('admin123', { log: false });
  cy.get(UI.submit).click();

  // Validasi yang tidak tergantung bahasa
  cy.location('pathname', { timeout: 20000 }).should('include', '/web/index.php/dashboard');
  cy.get(UI.dashH6, { timeout: 10000 }).should('be.visible');
}

describe('Tugas 16 - Login OrangeHRM dengan cy.intercept (endpoint beda tiap case)', () => {

  // TC-001: Intercept GET i18n saat halaman login dibuka
  it('TC-001: Intercept GET /core/i18n/messages saat load login, lalu login sukses', () => {
    cy.intercept('GET', '**/web/index.php/core/i18n/messages').as('i18n');
    visitLogin();
    cy.wait('@i18n').its('response.statusCode').should('eq', 200);
    doLogin();
  });

  // TC-002: Intercept POST /events/push setelah login
  it('TC-002: Intercept POST /events/push setelah login', () => {
    visitLogin();
    cy.intercept('POST', '**/web/index.php/events/push').as('eventsPush');
    doLogin();
    cy.wait('@eventsPush').its('response.statusCode').should('eq', 200);
  });

  // TC-003: Intercept GET /api/v2/dashboard/employees/time-at-work
  it('TC-003: Intercept GET /api/v2/dashboard/employees/time-at-work setelah login', () => {
    visitLogin();
    cy.intercept('GET', '**/web/index.php/api/v2/dashboard/employees/time-at-work*').as('timeAtWork');
    doLogin();
    cy.wait('@timeAtWork').its('response.statusCode').should('eq', 200);
  });

  // TC-004: Intercept GET /api/v2/dashboard/shortcuts
  it('TC-004: Intercept GET /api/v2/dashboard/shortcuts setelah login', () => {
    visitLogin();
    cy.intercept('GET', '**/web/index.php/api/v2/dashboard/shortcuts').as('shortcuts');
    doLogin();
    cy.wait('@shortcuts').its('response.statusCode').should('eq', 200);
  });

  // TC-005: Intercept GET /api/v2/buzz/feed
  it('TC-005: Intercept GET /api/v2/buzz/feed setelah login', () => {
    visitLogin();
    cy.intercept('GET', '**/web/index.php/api/v2/buzz/feed*').as('buzzFeed');
    doLogin();
    cy.wait('@buzzFeed').its('response.statusCode').should('eq', 200);
  });

  // TC-006: Intercept GET /api/v2/dashboard/employees/leaves
  it('TC-006: Intercept GET /api/v2/dashboard/employees/leaves setelah login', () => {
    visitLogin();
    cy.intercept('GET', '**/web/index.php/api/v2/dashboard/employees/leaves*').as('leaves');
    doLogin();
    cy.wait('@leaves').its('response.statusCode').should('eq', 200);
  });
});
