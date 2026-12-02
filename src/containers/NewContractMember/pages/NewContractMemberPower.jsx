import { useEffect } from "react"
import { useTranslation } from "react-i18next"

import Grid from "@mui/material/Grid"
import Typography from "@mui/material/Typography"

import Powers from "../../../components/Powers"
import SelectField from "../../../components/SelectField/SelectField"
import { PHASE, SUPPLY_STATUS } from "../../../data/contractConstants"

const NewContractMemberPower = (props) => {
  const { sendTrackEvent, values } = props

  const { t } = useTranslation()
  const trackID = "power"

  useEffect(() => {
    sendTrackEvent(trackID)
  }, [])

  const phase_options = {
    [PHASE.SINGLE_PHASE]: t("PHASE_MONO"),
    [PHASE.THREE_PHASE]: t("PHASE_TRI"),
  }

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Grid item xs={12}>
          <Typography variant="headline4.regular">
            {values?.supply_status === SUPPLY_STATUS.ACTIVE
              ? t("POWER_TITLE")
              : t("TENSION_AND_POWER")}
          </Typography>
        </Grid>
        {values?.supply_status === SUPPLY_STATUS.INACTIVE && (
          <Grid item xs={12} sm={12}>
            <SelectField
              label={t("CURRENT_INSTALLATION_TYPE")}
              value={values?.contract?.phase}
              fieldName="contract.phase"
              options={phase_options}
              {...props}
            />
          </Grid>
        )}
        <Grid item xs={12}>
          <Typography variant="body.sm.regular" color="secondary.extraDark">
            {values?.supply_status === SUPPLY_STATUS.ACTIVE
              ? t("RECOMMENDATION_SUBTITLE")
              : ""}
          </Typography>
        </Grid>
      </Grid>
      <Grid item xs={12} sm={12}>
        <Powers {...props} />
      </Grid>
    </Grid>
  )
}
export default NewContractMemberPower
