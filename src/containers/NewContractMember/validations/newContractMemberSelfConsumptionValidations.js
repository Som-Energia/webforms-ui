import * as Yup from "yup"

const newContractMemberSelfConsumptionValidations = Yup.object().shape({
  self_consumption_status: Yup.string()
    .required("REQUIRED_FIELD")
    .oneOf(["selfconsumption-on", "selfconsumption-off"]),
})

export default newContractMemberSelfConsumptionValidations
