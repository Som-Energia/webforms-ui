import * as Yup from "yup"

import { CURRENT_HOLDER_CHOICE } from "../../../data/contractConstants"

const newContractHolderValidations = Yup.object().shape({
  is_current_contract_holder: Yup.string()
    .required("REQUIRED_FIELD")
    .oneOf(Object.values(CURRENT_HOLDER_CHOICE)),
})

export default newContractHolderValidations
