import * as Yup from "yup"

const newContractMemberQuestionValidations = Yup.object().shape({
  membership_mode: Yup.string()
    .required("REQUIRED_FIELD")
    .oneOf(["member-on", "member-off", "member-link", "campaign-offer"]),
})

export default newContractMemberQuestionValidations
