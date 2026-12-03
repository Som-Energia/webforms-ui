import { useEffect } from "react"

import Divider from "@mui/material/Divider"
import Grid from "@mui/material/Grid"

import {
  NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS,
  NEW_MEMBER_CONTRACT_FORM_SUBSTEPS,
} from "../../../services/steps"
import { OtherConceptsSummary } from "./NewContractMemberSummary/OtherConceptsSummary/OtherConceptsSummary"
import { PricesSummary } from "./NewContractMemberSummary/PricesSummary/PricesSummary"
import { PrivacyPolicySummary } from "./NewContractMemberSummary/PrivacyPolicySummary/PrivacyPolicySummary"
import { ReviewFieldsSummary } from "./NewContractMemberSummary/ReviewFieldsSummary/ReviewFieldsSummary"
import { SendSignaturitCheckbox } from "./NewContractMemberSummary/SendSignaturit/SendSignaturitCheckbox"

const NewContractMemberSummary = (props) => {
  const {
    values,
    setFieldValue,
    setFieldTouched,
    sendTrackEvent,
    enableSendMailCheckbox,
  } = props

  const trackID = "contract-summary"

  const formSteps =
    values?.has_member === "member-off"
      ? NEW_MEMBER_CONTRACT_FORM_SUBSTEPS
      : values?.has_member === "member-on" ||
          values?.has_member === "member-link" ||
          values?.has_member === "campaign-offer"
        ? NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS
        : undefined

  useEffect(() => {
    sendTrackEvent(trackID)
  }, [])

  const handleCheckboxChange = async (value, fieldName) => {
    await setFieldValue(fieldName, value)
    setFieldTouched(fieldName, true)
  }

  return (
    <>
      <Grid container spacing={4}>
        {enableSendMailCheckbox && (
          <>
            <Grid item xs={12}>
              <SendSignaturitCheckbox
                checked={values?.send_email}
                onChange={(value) => handleCheckboxChange(value, "send_email")}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider sx={{ my: 2 }} />
            </Grid>
          </>
        )}
        <Grid item xs={12}>
          <ReviewFieldsSummary values={values} formSteps={formSteps} />
        </Grid>
        <Grid item xs={12}>
          <PricesSummary values={values} />
        </Grid>
        <Grid item xs={12}>
          <Divider sx={{ my: 2 }} />
        </Grid>
        <Grid item xs={12}>
          <OtherConceptsSummary />
        </Grid>
        <Grid item xs={12}>
          <Divider sx={{ my: 2 }} />
        </Grid>
        <Grid item xs={12}>
          <PrivacyPolicySummary
            values={values}
            onChange={(fieldName, value) =>
              handleCheckboxChange(value, fieldName)
            }
          />
        </Grid>
      </Grid>
    </>
  )
}
export default NewContractMemberSummary
