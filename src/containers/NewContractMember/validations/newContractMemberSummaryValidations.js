import * as Yup from "yup"

import { MEMBERSHIP_MODE } from "../../../data/contractConstants"

const newContractMemberSummaryValidations = Yup.object().shape({
  privacy_policy_accepted: Yup.bool()
    .required("UNACCEPTED_TERMS")
    .oneOf([true], "UNACCEPTED_TERMS"),
  generic_conditions_accepted: Yup.bool()
    .required("UNACCEPTED_TERMS")
    .oneOf([true], "UNACCEPTED_TERMS"),
  statutes_accepted: Yup.bool().when("membership_mode", {
    is: MEMBERSHIP_MODE.NEW_MEMBER,
    then: Yup.bool()
      .required("UNACCEPTED_TERMS")
      .oneOf([true], "UNACCEPTED_TERMS"),
    otherwise: Yup.bool().notRequired(),
  }),
})

export default newContractMemberSummaryValidations
