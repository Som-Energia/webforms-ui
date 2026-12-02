import * as Yup from "yup"

const newContractHolderValidations = Yup.object().shape({
  is_current_contract_holder: Yup.string()
    .required("REQUIRED_FIELD")
    .oneOf(["previous-holder-yes", "previous-holder-no"]),
})

export default newContractHolderValidations
