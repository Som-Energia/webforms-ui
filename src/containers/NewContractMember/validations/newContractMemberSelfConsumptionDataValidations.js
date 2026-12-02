import * as Yup from "yup"

import {
  AUXILIARY_SERVICES_CHOICE,
  INSTALLATION_SCOPE,
} from "../../../data/contractConstants"

const newContractMemberSelfConsumptionDataValidations = Yup.object().shape({
  self_consumption: Yup.object().shape({
    cau: Yup.string()
      .min(26, "CAU_INVALID_LENGTH")
      .max(26, "CAU_INVALID_LENGTH")
      .matches(/^ES[0-9]{16}[0-9A-Z]{4}A[0-9]{3}$/, "ERROR_INVALID_FIELD")
      .required("ERROR_REQUIRED_FIELD"),
    cau_valid: Yup.bool().when("installation_scope", {
      is: INSTALLATION_SCOPE.INDIVIDUAL,
      then: Yup.bool().oneOf([true], "CAU_NOT_MATCHING_CUPS"),
      otherwise: Yup.bool().oneOf([true], "ERROR_INVALID_FIELD"),
    }),
    installation_scope: Yup.string()
      .required("FILL_SELFCONSUMPTION_COLLECTIVE_INSTALLATION")
      .oneOf(Object.values(INSTALLATION_SCOPE)),
    installation_power_kw: Yup.number()
      .required("FILL_SELFCONSUMPTION_INSTALLATION_POWER")
      .max(100, "INSTALLATION_POWER_EXCEDED"),
    installation_situation_code: Yup.string().required(
      "FILL_SELFCONSUMPTION_INSTALLATION_SITUATION",
    ),
    technology: Yup.string().required("FILL_SELFCONSUMPTION_TECHNOLOGY"),
    auxiliary_services_choice: Yup.string()
      .required("FILL_SELFCONSUMPTION_AUX_SERVICES")
      .oneOf(Object.values(AUXILIARY_SERVICES_CHOICE)),
  }),
})

export default newContractMemberSelfConsumptionDataValidations
