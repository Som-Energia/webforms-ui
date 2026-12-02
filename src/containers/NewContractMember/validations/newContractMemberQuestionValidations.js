import * as Yup from "yup"

import { MEMBERSHIP_MODE } from "../../../data/contractConstants"

const newContractMemberQuestionValidations = Yup.object().shape({
  membership_mode: Yup.string()
    .required("REQUIRED_FIELD")
    .oneOf(Object.values(MEMBERSHIP_MODE)),
})

export default newContractMemberQuestionValidations
