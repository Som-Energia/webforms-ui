import { useEffect } from "react"
import { useTranslation } from "react-i18next"

import Grid from "@mui/material/Grid"
import Typography from "@mui/material/Typography"

import Chooser from "../../../components/Chooser/Chooser"
import InputTitle from "../../../components/InputTitle"
import { SELF_CONSUMPTION_STATUS } from "../../../data/contractConstants"
import { SolarpanelIcon } from "../../../data/icons/Icons"

const NewContractMemberSelfConsumptionChooser = (props) => {
  const { values, setFieldValue, sendTrackEvent } = props
  const { t } = useTranslation()
  const trackID = "self-consumption-chooser"

  useEffect(() => {
    sendTrackEvent(trackID)
  }, [])
  const handleSelfconsumptionQuestion = (value) => {
    setFieldValue("self_consumption_status", value)
  }

  const options = [
    {
      id: SELF_CONSUMPTION_STATUS.ACTIVE,
      icon: <SolarpanelIcon />,
      textHeader: t("SELFCONSUMPTION_YES_HEADER"),
    },
    {
      id: SELF_CONSUMPTION_STATUS.INACTIVE,
      icon: <SolarpanelIcon on={false} />,
      textHeader: t("SELFCONSUMPTION_NO_HEADER"),
    },
  ]

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Grid item xs={12}>
          <Typography variant="headline4.regular">
            {t("SELFCONSUMPTION_TITLE")}
          </Typography>
        </Grid>
        <Grid item xs={12}>
          <Typography variant="body.md.regular" color="secondary.extraDark">
            {t("RECOMMENDATION_SUBTITLE")}
          </Typography>
        </Grid>
      </Grid>

      <Grid item xs={12}>
        <Grid item xs={12} sx={{ mt: 1 }}>
          <InputTitle
            variant="subtitle4"
            text={t("SELFCONSUMPTION_ACTIVE")}
            required={true}
          />
          <Typography variant="body.md.regular" color="secondary.extraDark">
            {t("SELFCONSUMPTION_HELPER")}
          </Typography>
        </Grid>
      </Grid>
      <Grid item xs={12} sx={{ mt: 1 }}>
        <Chooser
          name="selfconsumption-question"
          options={options}
          value={values.self_consumption_status}
          handleChange={handleSelfconsumptionQuestion}
          maxWidth="12rem"
        />
      </Grid>
      {values.self_consumption_status === SELF_CONSUMPTION_STATUS.ACTIVE && (
        <Grid item xs={12}>
          <Typography variant="body.md.regular" color="secondary.extraDark">
            {t("SELFCONSUMPTION_WARNING")}
          </Typography>
        </Grid>
      )}
    </Grid>
  )
}

export default NewContractMemberSelfConsumptionChooser
