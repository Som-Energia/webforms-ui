export const keyByValue = (steps, value) => {
  const [key] = Object.entries(steps).find(([, val]) => val === value) || []
  return key || null
}

export const valueByKey = (steps, key, values) => {
  return steps[key(values)]
}

export const NextStep = {
  NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS: {
    LINK_MEMBER: () => "SUPPLY_POINT",
    SUPPLY_POINT: () => "SUPPLY_INFO",
    SUPPLY_INFO: () => "POWER",
    POWER: (values) =>
      values.membership_mode === "member-on" &&
      values.supply_status === "light-off"
        ? "DONATION"
        : (values.membership_mode === "member-link" ||
              values.membership_mode === "campaign-offer") &&
            values.supply_status === "light-off"
          ? "MEMBER_INFO"
          : "SELFCONSUMPTION",
    SELFCONSUMPTION: (values) =>
      values.supply_status === "light-on" &&
      values.self_consumption_status === "selfconsumption-on"
        ? "SELFCONSUMPTION_INFO"
        : "HOLDER_INFO",
    SELFCONSUMPTION_INFO: () => "HOLDER_INFO",
    HOLDER_INFO: (values) =>
      values.membership_mode === "member-on" &&
      values.supply_status === "light-on"
        ? "DONATION"
        : "MEMBER_INFO",
    MEMBER_INFO: () => "DONATION",
    DONATION: () => "PAYMENT_INFO",
    PAYMENT_INFO: () => "SUMMARY",
    SUMMARY: () => "SIGNATURE",
  },
  NEW_MEMBER_CONTRACT_FORM_SUBSTEPS: {
    IDENTIFY_MEMBER: () => "MEMBER_INFO",
    MEMBER_INFO: () => "SUPPLY_POINT",
    SUPPLY_POINT: () => "SUPPLY_INFO",
    SUPPLY_INFO: () => "POWER",
    POWER: (values) =>
      values.supply_status === "light-off" ? "DONATION" : "SELFCONSUMPTION",
    SELFCONSUMPTION: (values) =>
      values.supply_status === "light-on" &&
      values.self_consumption_status === "selfconsumption-on"
        ? "SELFCONSUMPTION_INFO"
        : "HOLDER_INFO",
    SELFCONSUMPTION_INFO: () => "HOLDER_INFO",
    HOLDER_INFO: () => "DONATION",
    DONATION: () => "PAYMENT_INFO",
    PAYMENT_INFO: () => "SUMMARY",
    SUMMARY: () => "SIGNATURE",
  },
  NEW_HOLDER_CHANGE_FORM_SUBSTEPS: {
    SUPPLY_POINT: () => "MEMBER_QUESTION",
    MEMBER_QUESTION: (values) =>
      values.has_member === "member-link" || values.has_member === "member-on"
        ? "IDENTIFY_MEMBER"
        : "MEMBER_INFO",
    IDENTIFY_MEMBER: (values) =>
      values.has_member === "member-on" ? "ESPECIAL_CASES" : "MEMBER_INFO",
    MEMBER_INFO: () => "ESPECIAL_CASES",
    ESPECIAL_CASES: () => "DONATION",
    DONATION: () => "PAYMENT_INFO",
    PAYMENT_INFO: () => "SUMMARY",
    SUMMARY: () => "SIGNATURE",
  },
}
