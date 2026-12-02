import * as Yup from "yup"

import { SELF_CONSUMPTION_STATUS } from "../../../data/contractConstants"

const newContractMemberSelfConsumptionValidations = Yup.object().shape({
  self_consumption_status: Yup.string()
    .required("REQUIRED_FIELD")
    .oneOf(Object.values(SELF_CONSUMPTION_STATUS)),
})

export default newContractMemberSelfConsumptionValidations
