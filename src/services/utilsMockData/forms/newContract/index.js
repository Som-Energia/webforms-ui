import {
  address,
  client,
  iban_values,
  random_cups,
  random_iban,
  random_nif,
  random_number,
} from "../../common"

export const selfconsumption = {
  entryValues: {
    cau: "EU12341234435THISISACAU",
    cau_error: false,
    installation_scope: "individual",
    installation_situation_code: "01",
    technology: "b11",
    auxiliary_services_choice: "auxiliary-service-yes",
    installation_power_kw: "5",
  },
  normalizedData: {
    cau: "EU12341234435THISISACAU",
    collective_installation: false,
    installation_power: "5000",
    installation_type: "01",
    aux_services: true,
    technology: "b11",
  },
  empty: {
    cau_error: false,
    installation_situation_code: "",
    technology: "b11",
    installation_power_kw: "",
  },
}

const contractHolder = {
  nif: random_nif,
  person_type: "physic-person",
  legal_representative_vat: "",
  legal_representative_name: "",
  name: "Luffy",
  surname1: "D",
  surname2: "Monkey",
  gender: "male",
  birthdate: new Date("1997-05-05T07:14:08.925Z"),
  email: "luffy@example.coop",
  email_confirmation: "luffy@example.coop",
  phone: "612345678",
  phone_code: "+34",
  phone_valid: true,
  language: "ca_ES",
  referral_source: "",
  legal_person_accepted: false,
}

const entryValues = {
  cups: random_cups,
  membership_mode: "member-on",
  supply_status: "light-on",
  is_current_contract_holder: "previous-holder-yes",
  voluntary_donation: false,
  cadastral_reference_valid: true,
  supply_point: {
    cnae: "9820",
    right_to_use_declaration_accepted: true,
    is_housing: true,
    cnae_valid: true,
  },
  supply_point_address: address.entryValues,
  holder_address: address.empty,
  existing_member: {
    number: random_number,
    nif: random_nif,
    member_verified: true,
  },
  contract_holder: client.empty,
  payment: { ...iban_values, payment_method: "iban" },
  contract: {
    pricing_mode: "",
    power_band: "power-lower-15kw",
    powers_kw_by_period: { power1: "2", power2: "2" },
  },
  self_consumption_status: "selfconsumption-off",
  self_consumption: selfconsumption.empty,
  privacy_policy_accepted: true,
  generic_conditions_accepted: true,
  statutes_accepted: true,
  commercial_information_accepted: false,
}

const contractInfo = {
  cnae: "9820",
  cups: random_cups,
  cups_address: address.normalizedData,
  is_indexed: false,
  powers: ["2000", "2000"],
  process: "C1",
  tariff: "2.0TD",
}

const normalizedData = {
  linked_member: "already_member",
  linked_member_info: { code: random_number, vat: random_nif },
  contract_info: contractInfo,
  donation: false,
  iban: random_iban,
  payment_type: "remesa",
  sepa_accepted: true,
  send_email: false,
  general_contract_terms_accepted: true,
  privacy_conditions: true,
  statutes_accepted: true,
}

const alreadyMember = { entryValues, normalizedData }

const sponsored = {
  entryValues: {
    ...entryValues,
    membership_mode: "member-link",
    holder_address: address.entryValues,
    contract_holder: contractHolder,
  },
  normalizedData: {
    ...normalizedData,
    linked_member: "sponsored",
    contract_owner: {
      ...client.physical.normalizedData,
      address: address.normalizedData,
    },
  },
}

const { linked_member_info: _linkedMemberInfo, ...newMemberNormalizedData } = normalizedData
const newMember = {
  entryValues: {
    ...sponsored.entryValues,
    membership_mode: "member-off",
    voluntary_donation: true,
    existing_member: { number: "", nif: "" },
    contract: { ...entryValues.contract, pricing_mode: "periods" },
    is_client: false,
  },
  normalizedData: {
    ...newMemberNormalizedData,
    linked_member: "new_member",
    donation: true,
    new_member_info: {
      ...client.physical.normalizedData,
      address: address.normalizedData,
    },
  },
}

const A3_indexed = {
  entryValues: {
    ...entryValues,
    supply_status: "light-off",
    voluntary_donation: true,
    contract: {
      ...entryValues.contract,
      pricing_mode: "indexed",
      powers_kw_by_period: { power1: "2.1", power2: "2.5" },
      phase: "mono",
    },
    is_client: false,
  },
  normalizedData: {
    ...normalizedData,
    donation: true,
    contract_info: {
      ...contractInfo,
      is_indexed: true,
      powers: ["2100", "2500"],
      process: "A3",
      phase: "230",
    },
  },
}

const A3_periods_has_light = {
  entryValues: {
    ...A3_indexed.entryValues,
    contract: { ...A3_indexed.entryValues.contract, pricing_mode: "atr" },
  },
  normalizedData: {
    ...A3_indexed.normalizedData,
    contract_info: {
      ...A3_indexed.normalizedData.contract_info,
      is_indexed: false,
    },
  },
}

const C2_30TD = {
  entryValues: {
    ...entryValues,
    is_current_contract_holder: "previous-holder-no",
    voluntary_donation: true,
    contract: {
      pricing_mode: "periods",
      power_band: "power-higher-15kw",
      powers_kw_by_period: {
        power1: "10",
        power2: "12",
        power3: "13",
        power4: "14",
        power5: "14",
        power6: "16",
      },
    },
    is_client: false,
  },
  normalizedData: {
    ...normalizedData,
    donation: true,
    contract_info: {
      ...contractInfo,
      powers: ["10000", "12000", "13000", "14000", "14000", "16000"],
      process: "C2",
      tariff: "3.0TD",
    },
  },
}

const withSelfconsumption = {
  entryValues: {
    ...entryValues,
    voluntary_donation: true,
    supply_point: {
      ...entryValues.supply_point,
      attachments: [
        { filename: "road_poneglyph.jpg", filehash: "road_poneglyph.jpg" },
      ],
    },
    contract: { ...entryValues.contract, pricing_mode: "periods" },
    self_consumption_status: "selfconsumption-on",
    self_consumption: selfconsumption.entryValues,
    is_client: false,
  },
  normalizedData: {
    ...normalizedData,
    donation: true,
    self_consumption: selfconsumption.normalizedData,
    attachments: [{ filename: "road_poneglyph.jpg", category: "invoice" }],
  },
}

const cadastralReference = {
  entryValues: {
    ...entryValues,
    voluntary_donation: true,
    cadastral_reference: "8277124 YR8968U 5098 BP",
    contract: { ...entryValues.contract, pricing_mode: "periods" },
    is_client: false,
  },
  normalizedData: {
    ...normalizedData,
    donation: true,
    contract_info: {
      ...contractInfo,
      cups_cadastral_reference: "8277124YR8968U5098BP",
    },
  },
}

const { iban: _iban, sepa_accepted: _sepaAccepted, ...tpvNormalizedData } = normalizedData
const paymentTPV = {
  entryValues: {
    ...entryValues,
    payment: {
      payment_method: "credit_card",
      payment_authorization_accepted: true,
    },
    contract: { ...entryValues.contract, pricing_mode: "periods" },
    is_client: false,
  },
  normalizedData: {
    ...tpvNormalizedData,
    payment_type: "tpv",
    payment_authorization_accepted: true,
  },
}

export default {
  alreadyMember,
  sponsored,
  campaign: {
    ...sponsored,
    entryValues: { ...sponsored.entryValues, membership_mode: "campaign-offer" },
  },
  newMember,
  A3_indexed,
  A3_periods_has_light,
  C2_30TD,
  selfconsumption: withSelfconsumption,
  cadastraslReference: cadastralReference,
  paymentTPV,
}
