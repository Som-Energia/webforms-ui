/// <reference types="cypress" />

const SUCCESS_TITLE = "Has sol·licitat la tarifa:"
const TARGET_TARIFF_NAME = "2.0TD_SOM"


describe('Modify Tariff', () => {
  Cypress.on('uncaught:exception', (error, runnable) => {
    console.error(error)
    return false
  })
  beforeEach(() => {

    cy.intercept('GET', '/ping', {
      statusCode: 200,
      body: {
        state: true,
        status: "ONLINE"
      }
    })

    cy.intercept('GET', '/procedures/can_change_contract_price_type*', {
      statusCode: 200,
      body: {
        data: {
          k_coefficient_eurkwh: null,
          target_tariff: TARGET_TARIFF_NAME
        }
      },
    }).as('canChangeTariff')

    cy.intercept('POST', '/procedures/change_contract_price_type', {
      statusCode: 200,
      body: {
        data: {
          status: "OK"
        }
      }
    }).as('changeTariff')

    cy.visit(`/ca/contract/tariff/indexed/${TARGET_TARIFF_NAME}`)

  })

  it('Change Tariff to indexada', function () {
    cy.request('/static/docs/ca/general-and-indexed-specific-terms.html')
      .its('body')
      .then((htmlContent) => {
      cy.intercept('GET', `/static/docs/ca/general-and-indexed-specific-terms.html`, {
        statusCode: 200,
        headers: { 'content-type': 'text/html' },
        body: htmlContent
      }).as('generalTerms')

      cy.get('[data-cy="next"]').click()

      cy.wait('@canChangeTariff')
        .its('request.query.target_tariff_name')
        .should('eq', TARGET_TARIFF_NAME)

      cy.get('[data-cy="next"]').click()

      cy.get('[id=change-tarif-terms-check]').click()

      // dialog with conditions
      cy.get('[data-cy="accept"]').click()

      cy.get('[id=terms-dialog-accept-btn]').click()

      cy.get('[id=change-tariff-particular-terms-check]').click()

      cy.get('body').then(($body) => {
        if ($body.find('#change-tariff-pilot-terms-check').length) {
          cy.get('[id=change-tariff-pilot-terms-check]').click()
        }
      })

      cy.get('[id=tariff-change-submit]').click()

      cy.wait('@changeTariff')
        .its('request.body.target_tariff_name')
        .should('eq', TARGET_TARIFF_NAME)

      cy.get('[id=success-page-title]').should(
        'contain',
        SUCCESS_TITLE
      )
    })
  })
})
