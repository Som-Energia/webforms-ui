const personalDataPaths = () =>
  cy.get('[data-cy="contract-form"], [data-cy="member-form"]').then(($form) =>
    $form.is('[data-cy="contract-form"]')
      ? { entity: 'contract_holder', address: 'holder_address' }
      : { entity: 'new_member', address: 'address' }
  )

Cypress.Commands.add('identifyNewMember', (nif) => {
  cy.intercept('GET', '/check/vat/exists/*', {
    statusCode: 200,
    body: {
      data: {
        exists: false,
        is_member: false,
        is_selfconsumption_owner: false,
        valid: true
      },
      state: true,
      status: 'ONLINE'
    }
  }).as('checkVAT')

  personalDataPaths().then(({ entity }) => {
    cy.get(`[data-cy="${entity}.nif"]`).type(nif)
  })
  cy.wait('@checkVAT')
  cy.get('[data-cy=next]').should('not.be.disabled')
  cy.get('[data-cy=next]').click()
})

Cypress.Commands.add('acceptTermsAndsubmitNewMember', (status, error = false) => {
  cy.get('[data-cy="privacy_policy"]').click()
  cy.get('[data-cy="statutes"]').click()
  cy.intercept('POST', '/form/soci/alta', {
    statusCode: !error ? 200 : 500,
    body: {
      state: status
    }
  })
  cy.get('[data-cy="next"]').click()
  let icon = status ? "success-icon" : "error-icon"
  cy.get('[data-cy=' + icon + ']').should('exist')
})

Cypress.Commands.add('personalPhysicalDataMember', (personalData, validAddress, optionalData = false) => {
  personalDataPaths().then(({ entity, address }) => {
    cy.get(`[data-cy="${entity}.name"]`).type(personalData.name)
    cy.get(`[data-cy="${entity}.surname1"]`).type(personalData.surname1)
    cy.get(`[data-cy="${entity}.surname2"]`).type(personalData.surname2)
    cy.get(`[data-cy="${address}"]`).type(validAddress.input, { delay: 500 })
    cy.contains(personalData.street).click()
    cy.get(`[data-cy="${address}.number"]`).clear()
    cy.get(`[data-cy="${address}.number"]`).type(22, { delay: 500 })
    cy.get(`[data-cy="${address}.bloc"]`).type('Omega')
    cy.get(`[data-cy="${address}.stairs"]`).type('B')
    cy.get(`[data-cy="${address}.floor"]`).type('1')
    cy.get(`[data-cy="${address}.door"]`).type('3')
    cy.get(`[data-cy="${entity}.email"]`).type(personalData.email)
    cy.get(`[data-cy="${entity}.email_confirmation"]`).type(personalData.email2)
    cy.get(`[data-cy="${entity}.phone"]`).type(personalData.phone)
    cy.get(`[data-cy="${entity}.phone"]`).focused().blur()

    if (optionalData) {
      cy.get(`[id="${entity}.gender"]`).click()
      cy.get(`[id="${entity}.gender-female"]`).click()
      cy.get('[placeholder="DD/MM/YYYY"]').type(personalData.birthdate)
      cy.get(`[id="${entity}.referral_source"]`).click()
      cy.get(`[id="${entity}.referral_source-O1_SOM_SERVEIS"]`).click()
    }

    cy.get('[data-cy=next]').click()
  })
})

Cypress.Commands.add(
  'personalLegalDataMember',
  (personalData, validAddress, optionalData = false) => {
    personalDataPaths().then(({ entity, address }) => {
      cy.get(`[data-cy="${entity}.name"]`).type(personalData.name)
      cy.get(`[data-cy="${entity}.legal_representative_name"]`).type(personalData.proxyname)
      cy.get(`[data-cy="${entity}.legal_representative_vat"]`).type(personalData.proxynif)
      cy.get(`[data-cy="${address}"]`).type(validAddress.input, { delay: 500 })
      cy.contains(personalData.street).click()

      cy.get(`[data-cy="${address}.number"]`).clear()
      cy.get(`[data-cy="${address}.number"]`).type(22, { delay: 500 })
      cy.get(`[data-cy="${address}.bloc"]`).type('Omega')
      cy.get(`[data-cy="${address}.stairs"]`).type('B')
      cy.get(`[data-cy="${address}.floor"]`).type('1')
      cy.get(`[data-cy="${address}.door"]`).type('3')
      cy.get(`[data-cy="${entity}.email"]`).type(personalData.email)
      cy.get(`[data-cy="${entity}.email_confirmation"]`).type(personalData.email2)
      cy.get(`[data-cy="${entity}.phone"]`).type(personalData.phone)
      cy.get(`[data-cy="${entity}.phone"]`).focused().blur()

      if (optionalData) {
        cy.get(`[id="${entity}.referral_source"]`).click()
        cy.get(`[id="${entity}.referral_source-O1_SOM_SERVEIS"]`).click()
      }

      cy.get('[data-cy="legal_person"]').click()

      cy.get('[data-cy=next]').click()
    })
  }
)

Cypress.Commands.add(
  'nifAndPersonalLegalDataMember',
  (nif, personalData, validAddress, optionalData = false) => {
    personalDataPaths().then(({ entity }) => {
      cy.get(`[data-cy="${entity}.nif"]`).type(nif)
      cy.personalLegalDataMember(personalData, validAddress, optionalData)
    })
  }
)

Cypress.Commands.add('choosePaymentMethod', (creditCard = false) => {
  const optionValue = creditCard ? 'credit_card' : 'iban'
  cy.get('[data-cy="method-payment-question"]')
    .get(`[data-cy="${optionValue}"]`)
    .click()
})

Cypress.Commands.add('paymentData', (iban) => {
  cy.get('[data-cy="iban_number"]').type(iban)

  cy.get('[data-cy="iban_check"]').click()

  cy.get('[data-cy=next]').click()
})

Cypress.Commands.add('personalPhysicalcheckReviewNewMemberStep', (nif) => {
  cy.get('[data-cy="privacy_policy"]').click()

  cy.get('[data-cy="statutes"]').click()

  cy.get('[id="edit_button"]').click()

  cy.get('button').contains(nif)
})

Cypress.Commands.add('personalLegalcheckReviewNewMemberStep', (nif) => {
  cy.get('[data-cy="privacy_policy"]').click()

  cy.get('[data-cy="statutes"]').click()

  cy.get('[data-cy="comercial_info_accepted"]').click()

  cy.get('[id="edit_button"]').click()

  cy.get('button').contains(nif)
})
