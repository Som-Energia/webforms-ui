import { useContext, useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import Grid from "@mui/material/Grid"
import Typography from "@mui/material/Typography"

import AlertBox from "../../../components/AlertBox/AlertBox"
import Chooser from "../../../components/Chooser/Chooser"
import CUPS from "../../../components/Cups/CUPS"
import ErrorDialog from "../../../components/ErrorDialog/ErrorDialog"
import InputTitle from "../../../components/InputTitle"
import TermsDialog from "../../../components/TermsDialog"
import PopUpContext from "../../../context/PopUpContext"
import { SUPPLY_STATUS } from "../../../data/contractConstants"
import { LightbulbIcon } from "../../../data/icons/Icons"

const NewContractMemberSupplyPoint = ({ ...props }) => {
  const trackID = "supply-point"
  const { setContent } = useContext(PopUpContext)

  const { values, setValues, sendTrackEvent, socialTariffByPass } = props
  const { t } = useTranslation()
  const [openLightOffDialog, setOpenLightOffDialog] = useState(false)

  const handleLightQuestion = (value) => {
    setValues((current) => ({
      ...current,
      supply_status: value,
      self_consumption_status:
        value === SUPPLY_STATUS.INACTIVE
          ? undefined
          : current.self_consumption_status,
    }))
    if (value === SUPPLY_STATUS.INACTIVE) {
      setOpenLightOffDialog(true)
    }
  }

  const handleAcceptLightOffTerms = () => {
    setOpenLightOffDialog(false)
  }

  useEffect(() => {
    sendTrackEvent(trackID)
  }, [])

  useEffect(() => {
    if (values.has_social_tariff && values.cups_valid && !socialTariffByPass) {
      setContent(
        <ErrorDialog
          severity="error"
          descriptions={[t("POP_UP_SIPS_CUP")]}
          onClose={setContent}
        />,
      )
    }
  }, [
    values.has_social_tariff,
    values.cups_valid,
    socialTariffByPass,
    setContent,
    t,
  ])

  const options = [
    {
      id: SUPPLY_STATUS.ACTIVE,
      icon: <LightbulbIcon />,
      textHeader: t("LIGHT_YES"),
      textBody: t("LIGHT_MARKETER_YES"),
    },
    {
      id: SUPPLY_STATUS.INACTIVE,
      icon: <LightbulbIcon on={false} />,
      textHeader: t("LIGHT_NO"),
      textBody: t("LIGHT_MARKETER_NO"),
    },
  ]

  return (
    <Grid container spacing={0}>
      <Grid item xs={12}>
        <AlertBox
          id="percent_value_error"
          description={t("RECOMMENDATION_SUBTITLE")}
          severity={"warning"}
          variant={"body.md.regular"}
        />
      </Grid>
      <Grid item xs={12}>
        <Typography variant="headline4.regular" mb={2}>
          {t("CUPS_TITLE")}
        </Typography>
      </Grid>
      <Grid item xs={12}>
        <CUPS {...props} />
      </Grid>
      <Grid item xs={12} style={{ marginTop: "32px" }}>
        <InputTitle
          variant="body.md.regular"
          text={t("HAS_LIGHT_TITLE")}
          required={true}
        />
      </Grid>
      <Grid item style={{ marginTop: "16px" }}>
        <Chooser
          name="light-question"
          options={options}
          value={values.supply_status}
          handleChange={handleLightQuestion}
        />
      </Grid>
      {openLightOffDialog && (
        <TermsDialog
          title={t("LIGHT_OFF_TERMS")}
          open={openLightOffDialog}
          onAccept={handleAcceptLightOffTerms}
          acceptText={"I_AGREE"}
          maxWidth="sm">
          <span
            dangerouslySetInnerHTML={{
              __html: t("LIGHT_OFF_CONTRACT_TERMS", {
                url: t("LIGHT_OFF_URL"),
              }),
            }}
          />
        </TermsDialog>
      )}
    </Grid>
  )
}

export default NewContractMemberSupplyPoint
