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
    is_juridic: client.person_type === "physic-person" ? false : true,
    email: client.email?.toLowerCase(),
    phone: `${client.phone_code} ${client.phone}`,
    lang: client.language,
  }
  if (data.is_juridic) {
    data["proxy_name"] = client.proxyname
    data["proxy_vat"] = client.proxynif
    data["legal_person_accepted"] = client.legal_person_accepted
  } else {
    data["surname"] = `${client.surname1} ${client.surname2}`.trim()
  }
  if (client.gender) {
    data["gender"] = client.gender
  }
  if (client.birthdate) {
    data["birthdate"] = client.birthdate.toISOString().split("T")[0]
  }
  if (client.referral_source) {
    data["referral_source"] = client.referral_source
  }
  return data
}

export const normalizeHolderChangeClient = (client, address) => {
  let data = {
    vat: client.nif,
    name: client.name,
    email: client.email,
    phone1: `${client.phone_code} ${client.phone}`,
    language: client.language,
    state: parseInt(address.state.id),
    city: parseInt(address.city.id),
    postal_code: address.postal_code,
    address:
      `${address.street} ${address.number} ${address.floor} ${address.stairs} ${address.door} ${address.bloc}`.trim(),
  }
  if (data.is_juridic) {
    data["proxy_name"] = client.proxyname
    data["proxy_vat"] = client.proxynif
    data["legal_person_accepted"] = client.legal_person_accepted
  } else {
    data["surname1"] = client.surname1
    data["surname2"] = client.surname2
  }
  if (client.gender) {
    data["gender"] = client.gender
  }
  if (client.birthdate) {
    data["birthdate"] = client.birthdate.toISOString().split("T")[0]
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
      selfconsumption.collective_installation === "collective" ? true : false,
    installation_power: String(
      Math.round(selfconsumption.installation_power * 1000),
    ),
    installation_type: selfconsumption.installation_type,
    aux_services:
      selfconsumption.aux_services === "auxiliary-service-yes" ? true : false,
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

export const normalizeAttachments = (supply_point_attachment, process) => {
  let data = {
    filename: supply_point_attachment,
    category: process === "A3" ? "new_contract" : "invoice",
  }
  return data
}

const getLinkedMemberType = (data, isSponsoredContract) => {
  if (isSponsoredContract) {
    return "sponsored"
  }

  if (!data.member.link_member && data.has_member !== "campaign-offer") {
    return "new_member"
  }

  if (data.has_member === "member-on") {
    return "already_member"
  }

  return "sponsored"
}

export const newNormalizeContract = (
  data,
  gurbCode,
  owner,
  lead_tag,
  { tokenType } = {},
) => {
  const isSponsoredContract = tokenType === "sponsoredContract"
  const powers = []
  const powers_max = data.contract.power_type === "power-lower-15kw" ? 2 : 6
  for (var i = 1; i <= powers_max; i++) {
    powers.push(data.contract.power[`power${i}`])
  }
  const process = contractProcess(
    data.has_light === "light-off",
    data.previous_holder === "previous-holder-yes",
  )

  const paymentType =
    data.new_member.payment_method === "credit_card" ? "tpv" : "remesa"

  const finalContract = {
    linked_member: getLinkedMemberType(data, isSponsoredContract),
    contract_info: {
      cups: data.cups,
      tariff:
        data.contract.power_type === "power-lower-15kw" ? "2.0TD" : "3.0TD",
      is_indexed: data.contract.tariff_mode === "indexed",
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
    send_email: Boolean(data.send_email),
  }

  if (paymentType === "remesa") {
    finalContract["iban"] = data.new_member.iban
    finalContract["sepa_accepted"] = data.new_member.sepa_accepted
  }

  if (paymentType === "tpv") {
    finalContract["payment_authorization_accepted"] =
      data.new_member.payment_authorization_accepted
  }

  if (data.has_selfconsumption === "selfconsumption-on") {
    finalContract["self_consumption"] = normalizeSelfconsumption(
      data.self_consumption,
    )
  }

  if (data.cadastral_reference) {
    finalContract["contract_info"]["cups_cadastral_reference"] =
      data.cadastral_reference.replace(/\s/g, "")
  }

  if (
    isSponsoredContract ||
    (data.has_member !== "member-on" && data.member.link_member) ||
    data.has_member === "campaign-offer"
  ) {
    finalContract["contract_owner"] = normalizeClient(data.new_member)
    finalContract["contract_owner"]["address"] = normalizeAddress(data.address)
  }

  if (isSponsoredContract) {
    finalContract["sponsored_member_token"] = data.token
  } else if (data.member.link_member || data.has_member === "campaign-offer") {
    finalContract["linked_member_info"] = {
      vat: data.member.nif,
      code: data.member.number,
    }
  } else {
    finalContract["new_member_info"] = normalizeClient(data.new_member)
    finalContract["new_member_info"]["address"] = normalizeAddress(data.address)
  }

  if (data.has_light === "light-off") {
    finalContract["contract_info"]["phase"] =
      data.contract.phase === "mono" ? "230" : "3x230/400"
  }

  if (data.comercial_info_accepted) {
    finalContract["comercial_info_accepted"] = data.comercial_info_accepted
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
    data.new_member.payment_method === "credit_card" ? "card" : "bank"

  const finalHolderChange = {
    supply_point: {
      cups: data.cups,
      address: data.supply_point_address,
    },
    payment_method: paymentType,
    privacy_policy_accepted: data.privacy_policy_accepted,
    terms_accepted: data.generic_conditions_accepted,
    statutes_accepted: data.statutes_accepted,
    signature: true, // feature flag for ERP
  }

  if (paymentType === "bank") {
    finalHolderChange["payment"] = {
      iban: data.new_member.iban.replace(/\s+/g, ""),
      sepa_accepted: data.new_member.sepa_accepted,
      voluntary_cent: data.voluntary_donation,
    }
  }

  if (paymentType === "card") {
    finalHolderChange["payment_authorization_accepted"] =
      data.new_member.payment_authorization_accepted
  }

  finalHolderChange["holder"] = normalizeHolderChangeClient(
    data.new_member,
    data.address,
  )

  if (data.member.link_member || data.has_member === "member-on") {
    finalHolderChange["member"] = {
      vat: data.member.nif,
      number: data.member.number,
      link_member: true,
      become_member: false,
      invite_token: false,
    }
  } else if (data.has_member === "member-off") {
    finalHolderChange["member"] = {
      become_member: true,
      link_member: false,
      invite_token: false,
    }
  } else {
    finalHolderChange["member"] = {
      vat: data.member.nif,
      number: data.member.number,
      invite_token: true,
      link_member: false,
      become_member: false,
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

  const attachments = []
  if (data.supply_point.attachments_reason_death > 0)
    attachments.append(data.supply_point.attachments_reason_death)
  if (data.supply_point.attachments_reason_merge > 0)
    attachments.append(data.supply_point.attachments_reason_merge)
  if (data.supply_point.attachments_reason_electrodep > 0)
    attachments.append(data.supply_point.attachments_reason_electrodep)
  if (data.supply_point.attachments_reason_electrodep_census > 0)
    attachments.append(data.supply_point.attachments_reason_electrodep_census)

  if (attachments && attachments.length > 0) {
    finalHolderChange["attachments"] = []
    data.supply_point.attachments.forEach((attachment) => {
      finalHolderChange["attachments"].push(
        normalizeAttachments(attachment["filehash"], process),
      )
    })
  }
  console.log("finalHolderChange", finalHolderChange)
  return finalHolderChange
}
