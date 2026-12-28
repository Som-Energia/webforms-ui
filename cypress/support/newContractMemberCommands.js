Cypress.Commands.add('identifyMember', ({ nif, number }) => {
  cy.intercept('GET', `/check/soci/${number}/${nif}`, {
    statusCode: 200,
    body: {
      data: true,
      state: true,
      status: 'ONLINE'
    }
  }).as('checkContractMember')

  cy.get('[data-cy="vat"]').type(nif)
  cy.get('[data-cy="code"]').type(number)

  cy.wait('@checkContractMember').its('response.body.data').should('eq', true)
  cy.get('[data-cy=next]').should('not.be.disabled')
  cy.get('[data-cy=next]').click()
})

Cypress.Commands.add('contractMemberQuestion', (has_member = 'member-on') => {
  cy.get('[data-cy="member-question"]')
    .get(`[data-cy="${has_member}"]`)
    .click()
})

Cypress.Commands.add('contractMemberHolderQuestion', (has_light = "light-on", previous_holder = true) => {
  if (has_light === "light-on") {
    const holderQuestionValue = previous_holder ? 'previous-holder-yes' : 'previous-holder-no'
    cy.get('[data-cy="holder-question"]')
      .get(`[data-cy="${holderQuestionValue}"]`)
      .click()
  }
  if (has_light === "light-on"){
    cy.get('[data-cy=next]').click()
  }
})

Cypress.Commands.add('contractMemberDonationQuestion', (donation = true) => {
  cy.get('[data-cy="donation_question"]')
    .get(`[data-cy="${donation}"]`)
    .click()
  
  cy.get('[data-cy=next]').click()
})

Cypress.Commands.add('newContractIdentifySupplyPoint', (cups, has_light, statusCode = 200) => {
  //Intercept call to check CUPS
  cy.intercept('GET', '/check/cups/status/*', {
    statusCode: statusCode,
    body: {
      data: {
        cups: cups,
        status: 'new',
        tariff_type: null,
        has_social_tariff: false,
        knowledge_of_distri: true,
        tariff_name: '2.0TD'
      },
      state: statusCode === 200,
      status: 'ONLINE'
    }
  }).as('checkCUPS')

  cy.get('[data-cy="cups"]').type(cups)

  cy.get('[data-cy="light-question"]').get(`[data-cy="${has_light}"]`).click()

  if (has_light === "light-off"){
    cy.get('[data-cy=accept]').click()
  }

  cy.get('[data-cy=next]').click()
})

Cypress.Commands.add('newContractSupplyPointData', (data, house = 'no') => {
  cy.get('[data-cy="supply_point_address"]').type(data.validAddress.input)
  cy.contains(data.supplyPointData.street).click()
  cy.wait(1000)

  cy.get('[data-cy="supply_point_address.number"]').clear().type(22, { delay: 500 })

  cy.get('[id="supply_point.is_housing"]').click()

  if (house === "no"){
    cy.get(`[id="supply_point.is_housing-false"]`).click()
  } else {
    cy.get(`[id="supply_point.is_housing-true"]`).click()
  }

  cy.get(`[data-cy="cnae"]`).find('input').then(($ele) => {
    console.log('ele', $ele)
    if ($ele.is(":enabled")) {
      cy.get(`[name="cnae"]`).type(data.supplyPoint.cnae_no_house)
      cy.wait(500)
    }
    if ($ele.is(":disabled")) {
      cy.get(`[name="cnae"]`).type(data.supplyPoint.cnae_house, {force:true})
    }
  })

  cy.get('[data-cy="supply_point_accepted"]').click()
  cy.get('[data-cy=accept]').click()

  cy.get('[data-cy=next]').click()
})

Cypress.Commands.add('selfconsumptionData', (selfConsumption) => {
  cy.get('[data-cy="self_consumption.cau"]').type(selfConsumption.cau)

  const collectiveOptionValue = selfConsumption.collective_installation
  cy.get('[data-cy="collective_installation_question"]')
    .get(`[data-cy="${collectiveOptionValue}"]`)
    .click()

  cy.get('[data-cy="self_consumption.installation_power_kw"]').type(selfConsumption.installation_power)
  
  if (collectiveOptionValue !== 'individual') {
    cy.get('[id="self_consumption.installation_situation_code"]').click()
    cy.get('[id="self_consumption.installation_situation_code-01"]').click()
  }

  cy.get('[id="self_consumption.technology"]').click()
  cy.get('[id="self_consumption.technology-b11"]').click()

  const auxserviceOptionValue = selfConsumption.aux_services
  cy.get('[data-cy="aux_services_question"]')
    .get(`[data-cy="${auxserviceOptionValue}"]`)
    .click()
    
  cy.get('[data-cy=next]').click()

})

Cypress.Commands.add('contractMemberPaymentData', (paymentdata) => {
  const isCreditCard = paymentdata.paymentMethod === 'credit_card'

  // Payment Chooser maybe not exists in DOM
  cy.get('body').then(($body) => {
    const $question = $body.find('[data-cy="method-payment-question"]')
    if ($question.length > 0 &&
        $question.find('div[role="button"]').length === 2) {
      cy.choosePaymentMethod(isCreditCard)
    }
  })

  if (!isCreditCard) {
    cy.get('[data-cy="iban_number"]').type(paymentdata.iban)
  }

  cy.get('[data-cy="payment_auth_check"]').click()
  cy.get('[data-cy=accept]').click()

  cy.get('[data-cy=next]').should('not.be.disabled')
  cy.get('[data-cy=next]').click()
})

Cypress.Commands.add('contractMemberCheckReviewNewMemberStep', (nif, has_member='member-off') => {
  // Test API timeout... 
  cy.wait(8000)
  cy.get('[data-cy="privacy_policy"]').click()

  cy.get('[data-cy="generic_conditions_accepted"]').click()
  cy.get('[data-cy="generic_conditions_modal"]')
  cy.get('[data-cy=accept]').click()

  if (has_member === 'member-off'){
    cy.get('[data-cy="statutes"]').click()
  }

  cy.get('[id="edit_button"]').click()

  cy.get('button').contains(nif)
})

Cypress.Commands.add('acceptTermsAndsubmitNewContract', () => {
  throw new Error('Use acceptTermsAndsubmitNewContractFlow with explicit flow options')
})

Cypress.Commands.add('acceptTermsAndsubmitNewContractWithGurbCode', () => {
  throw new Error('Use acceptTermsAndsubmitNewContractFlow with explicit flow options')
})

Cypress.Commands.add('acceptTermsAndsubmitNewContractWithHolderChangeService', ({ status = true, error = false, cups, leadId = '1234' }) => {
  cy.intercept('post', `/procedures/request/${leadId}/${cups}/execute`, {
    statusCode: 200,
    body: {}
  })
  cy.acceptTermsAndsubmitNewContractFlow({ status, leadId, error, cups })
})

Cypress.Commands.add('acceptTermsAndsubmitNewContractFlow', ({
  status = true,
  error = false,
  leadId = '1234',
  cups,
  gurbCode,
} = {}) => {
  cy.intercept('POST', '/procedures/contract', {
    statusCode: !error ? 200 : 500,
    body: status
      ? {
          state: true,
          data: {
            lead_id: leadId
          }
        }
      : {
          state: false
        }
  })

  if (status && !error) {
    cy.intercept('GET', `/procedures/sign/contract/${leadId}?cups=${encodeURIComponent(cups)}&service=*` , {
      statusCode: 200,
      body: {
        data: {
          signaturit_url: 'https://signaturit.example/sign'
        }
      }
    })

    cy.intercept('POST', `/procedures/activate/${leadId}`, {
      statusCode: 200,
      body: {
        state: true
      }
    })
  }

  cy.get('[data-cy="next"]').click()

  if (!status || error) {
    cy.get('[data-cy=error-icon]').should('exist')
    return
  }

  cy.get('iframe[title="signaturit_iframe"]')
    .should('exist')
    .and('have.attr', 'src', 'https://signaturit.example/sign')

  cy.window().then((win) => {
    win.postMessage({ event: 'completed' }, '*')
  })


  if (gurbCode) {
    cy.resultRedirectComponent(gurbCode)
    return
  }

  cy.get('[data-cy=success-icon]').should('exist')
})

Cypress.Commands.add('resultRedirectComponent', (gurbCode = '1234') => {
  cy.get('[data-cy="redirect-button"]')
    .should('exist')
    .invoke('attr', 'href')
    .should('include', gurbCode)
})
