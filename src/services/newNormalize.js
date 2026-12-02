import dayjs from "dayjs"

import {
  AUXILIARY_SERVICES_CHOICE,
  CURRENT_HOLDER_CHOICE,
  INSTALLATION_SCOPE,
  MEMBERSHIP_MODE,
  PAYMENT_METHOD,
  PERSON_TYPE,
  PHASE,
  POWER_BAND,
  PRICING_MODE,
  SELF_CONSUMPTION_STATUS,
  SUPPLY_STATUS,
} from "../data/contractConstants"

export const normalizeAddress = (address) => {
  return {
    state_id: parseInt(address.state.id),
    city_id: parseInt(address.city.id),
    postal_code: address.postal_code,
    street: address.street,
    number: address.number,
    floor: address.floor,
    stair: address.stairs,
    door: address.door,
    block: address.bloc,
    cadas_tv: address.cadas_tv,
    cadas_street: address.cadas_street,
  }
}

export const normalizeClient = (client) => {
  let data = {
    vat: client.nif,
    name: client.name,
    is_juridic: client.person_type === PERSON_TYPE.PHYSICAL ? false : true,
    email: client.email?.toLowerCase(),
    phone: `${client.phone_code} ${client.phone}`,
    lang: client.language,
  }
  if (data.is_juridic) {
    data["proxy_name"] = client.legal_representative_name
    data["proxy_vat"] = client.legal_representative_vat
    data["legal_person_accepted"] = client.legal_person_accepted
  } else {
    data["surname"] = `${client.surname1} ${client.surname2}`.trim()
    if (client.gender) {
      data["gender"] = client.gender
    }
    if (client.birthdate) {
      const birthdate = dayjs(client.birthdate)
      if (!birthdate.isValid()) {
        throw new Error("Invalid contract holder birthdate")
      }
      data["birthdate"] = birthdate.format("YYYY-MM-DD")
    }
  }
  if (client.referral_source) {
    data["referral_source"] = client.referral_source
  }
  return data
}

export const normalizeSelfconsumption = (selfconsumption) => {
  let data = {
    cau: selfconsumption.cau,
    collective_installation:
      selfconsumption.installation_scope === INSTALLATION_SCOPE.COLLECTIVE
        ? true
        : false,
    installation_power: String(
      Math.round(selfconsumption.installation_power_kw * 1000),
    ),
    installation_type: selfconsumption.installation_situation_code,
    aux_services:
      selfconsumption.auxiliary_services_choice ===
      AUXILIARY_SERVICES_CHOICE.YES
        ? true
        : false,
    technology: selfconsumption.technology,
  }
  return data
}

export const contractProcess = (light_off, same_holder) => {
  if (light_off) {
    return "A3"
  } else if (same_holder) {
    return "C1"
  } else {
    return "C2"
  }
}

export const normalizeAttachments = (uploadedFileHash, process) => {
  let data = {
    filename: uploadedFileHash,
    category: process === "A3" ? "new_contract" : "invoice",
  }
  return data
}

export const normalizeHolderChangeAttachments = (
  supply_point_attachment,
  category,
) => {
  let data = {
    filename: supply_point_attachment,
    category: category,
  }
  return data
}

export const newNormalizeContract = (
  data,
  gurbCode,
  owner,
  lead_tag,
  { tokenType } = {},
) => {
  const isSponsoredContract = tokenType === "sponsoredContract"
  let linkedMember
  if (isSponsoredContract) {
    linkedMember = "sponsored"
  } else switch (data.membership_mode) {
    case MEMBERSHIP_MODE.NEW_MEMBER:
      linkedMember = "new_member"
      break
    case MEMBERSHIP_MODE.EXISTING_MEMBER:
    case MEMBERSHIP_MODE.SPONSORED:
      // API verification authorizes an existing member; it must never select membership creation.
      if (data.existing_member?.member_verified !== true) {
        throw new Error("Existing member must be verified")
      }
      linkedMember =
        data.membership_mode === MEMBERSHIP_MODE.EXISTING_MEMBER
          ? "already_member"
          : "sponsored"
      break
    case MEMBERSHIP_MODE.CAMPAIGN:
      linkedMember = "sponsored"
      break
    default:
      throw new Error("Unknown membership mode")
  }

  const powers = []
  const powers_max = data.contract.power_band === POWER_BAND.UP_TO_15_KW ? 2 : 6
  for (var i = 1; i <= powers_max; i++) {
    powers.push(data.contract.powers_kw_by_period[`power${i}`])
  }
  const process = contractProcess(
    data.supply_status === SUPPLY_STATUS.INACTIVE,
    data.is_current_contract_holder === CURRENT_HOLDER_CHOICE.YES,
  )

  const paymentType =
    data.payment.payment_method === PAYMENT_METHOD.CREDIT_CARD
      ? "tpv"
      : "remesa"

  const finalContract = {
    linked_member: linkedMember,
    contract_info: {
      cups: data.cups,
      tariff:
        data.contract.power_band === POWER_BAND.UP_TO_15_KW ? "2.0TD" : "3.0TD",
      is_indexed: data.contract.pricing_mode === PRICING_MODE.INDEXED,
      powers: powers.map((power) => String(Math.round(power * 1000))),
      cups_address: normalizeAddress(data.supply_point_address),
      cnae: data.supply_point.cnae.toString(),
      process: process,
    },
    payment_type: paymentType,
    donation: data.voluntary_donation,
    privacy_conditions: data.privacy_policy_accepted,
    general_contract_terms_accepted: data.generic_conditions_accepted,
    statutes_accepted: data.statutes_accepted,
    send_email: Boolean(data.send_signature_email),
  }

  if (paymentType === "remesa") {
    finalContract["iban"] = data.payment.iban
    finalContract["sepa_accepted"] = data.payment.sepa_accepted
  }

  if (paymentType === "tpv") {
    finalContract["payment_authorization_accepted"] =
      data.payment.payment_authorization_accepted
  }

  if (
    data.supply_status === SUPPLY_STATUS.ACTIVE &&
    data.self_consumption_status === SELF_CONSUMPTION_STATUS.ACTIVE
  ) {
    finalContract["self_consumption"] = normalizeSelfconsumption(
      data.self_consumption,
    )
  }

  if (data.cadastral_reference) {
    finalContract["contract_info"]["cups_cadastral_reference"] =
      data.cadastral_reference.replace(/\s/g, "")
  }

  if (linkedMember === "sponsored") {
    finalContract["contract_owner"] = normalizeClient(data.contract_holder)
    finalContract["contract_owner"]["address"] = normalizeAddress(
      data.holder_address,
    )
  }

  if (isSponsoredContract) {
    finalContract["sponsored_member_token"] = data.token
  } else if (linkedMember !== "new_member") {
    finalContract["linked_member_info"] = {
      vat: data.existing_member.nif,
      code: data.existing_member.number,
    }
  } else {
    finalContract["new_member_info"] = normalizeClient(data.contract_holder)
    finalContract["new_member_info"]["address"] = normalizeAddress(
      data.holder_address,
    )
  }

  if (data.supply_status === SUPPLY_STATUS.INACTIVE) {
    finalContract["contract_info"]["phase"] =
      data.contract.phase === PHASE.SINGLE_PHASE ? "230" : "3x230/400"
  }

  if (data.commercial_information_accepted) {
    finalContract["comercial_info_accepted"] =
      data.commercial_information_accepted
  }

  if (
    data.supply_point.attachments &&
    data.supply_point.attachments.length > 0
  ) {
    finalContract["attachments"] = []
    data.supply_point.attachments.forEach((attachment) => {
      finalContract["attachments"].push(
        normalizeAttachments(attachment["filehash"], process),
      )
    })
  }

  if (gurbCode) {
    finalContract["gurb_code"] = gurbCode
  }
  if (owner) {
    finalContract["owner"] = owner
  }
  if (lead_tag) {
    finalContract["lead_tag"] = lead_tag
  }
  return finalContract
}

export const newNormalizeHolderChange = (data) => {
  const paymentType =
    data.new_member.payment_method === "credit_card" ? "tpv" : "remesa"

  const finalHolderChange = {
    linked_member: data.member.link_member
      ? data.has_member === "member-on"
        ? "already_member"
        : "sponsored"
      : data.has_member === "member-off"
        ? "new_member"
        : "without_member",
    contract_info: {
      cups: data.cups,
    },
    payment_type: paymentType,
    donation: data.voluntary_donation,
    privacy_conditions: data.privacy_policy_accepted,
    general_contract_terms_accepted: data.generic_conditions_accepted,
    statutes_accepted: data.statutes_accepted,
    signature: true, // feature flag for ERP
  }

  if (paymentType === "remesa") {
    finalHolderChange["iban"] = data.new_member.iban
    finalHolderChange["sepa_accepted"] = data.new_member.sepa_accepted
  }

  if (paymentType === "tpv") {
    finalHolderChange["payment_authorization_accepted"] =
      data.new_member.payment_authorization_accepted
  }

  if (data.has_member !== "member-on") {
    finalHolderChange["contract_owner"] = normalizeClient(data.new_member)
    finalHolderChange["contract_owner"]["address"] = normalizeAddress(
      data.address,
    )
  }

  if (data.member.link_member) {
    finalHolderChange["linked_member_info"] = {
      vat: data.member.nif,
      code: data.member.number,
    }
  }

  if (data.comercial_info_accepted) {
    finalHolderChange["comercial_info_accepted"] = data.comercial_info_accepted
  }

  finalHolderChange["especial_cases"] = {
    reason_death: false,
    reason_merge: false,
    reason_electrodep: false,
  }

  if (data.especial_cases === "reason_death")
    finalHolderChange["especial_cases"]["reason_death"] = true

  if (data.especial_cases === "reason_merge")
    finalHolderChange["especial_cases"]["reason_merge"] = true

  if (data.especial_cases === "reason_electrodep")
    finalHolderChange["especial_cases"]["reason_electrodep"] = true

  const attachments = [
    ["attachments_reason_death", "holder_change_death"],
    ["attachments_reason_merge", "holder_change_merge"],
    ["attachments_reason_electrodep", "holder_change_medical"],
    ["attachments_reason_electrodep_census", "holder_change_medical"],
  ].flatMap(([field, category]) =>
    data.supply_point[field].map((attachment) =>
      normalizeHolderChangeAttachments(attachment.filehash, category),
    ),
  )
  if (attachments.length > 0) {
    finalHolderChange["attachments"] = attachments
  }
  finalHolderChange["service"] = "holder_change"
  return finalHolderChange
}
