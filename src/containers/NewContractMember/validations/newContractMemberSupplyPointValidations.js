import * as Yup from "yup"

const newContractMemberSupplyPointValidations = (socialTariffByPass) =>
  Yup.object().shape({
    cups: Yup.string()
      .min(20, "ERROR_FIELD_TOO_SHORT")
      .max(22, "ERROR_FIELD_TOO_LONG")
      .required("ERROR_REQUIRED_FIELD"),
    cups_valid: Yup.boolean().oneOf([true], "ERROR_INVALID_FIELD"),
    has_social_tariff: socialTariffByPass
      ? Yup.boolean()
      : Yup.boolean().oneOf([false], "ERROR_SOCIAL_TARIFF"),
    is_cups_status_eligible: Yup.boolean()
      .required("CUPS_IN_PROCESS")
      .oneOf([true], "CUPS_IN_PROCESS"),
    is_distributor_known: Yup.boolean()
      .required("UNKNOWN_DISTRIBUTOR")
      .oneOf([true], "UNKNOWN_DISTRIBUTOR"),
    supply_status: Yup.string()
      .required("REQUIRED_FIELD")
      .oneOf(["light-on", "light-off"]),
  })

export default newContractMemberSupplyPointValidations
