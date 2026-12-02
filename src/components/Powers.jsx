import { useTranslation } from "react-i18next"

import Grid from "@mui/material/Grid"
import { useTheme } from "@mui/material/styles"
import Typography from "@mui/material/Typography"

import { PowerIcon } from "../data/icons/Icons"
import Chooser from "./Chooser/Chooser"
import { HelperText } from "./InputField/InputField"
import PowerInputs from "./PowerInputs"

const Powers = (props) => {
  const { values, errors, touched, setFieldValue } = props

  const { t } = useTranslation()
  const theme = useTheme()

  const handlePowerQuestion = async (value) => {
    await setFieldValue("contract.power_band", value)
    setFieldValue("contract.powers_kw_by_period", {})
  }

  const options = [
    {
      id: "power-lower-15kw",
      icon: <PowerIcon />,
      textHeader: t("POWER_LOWER_15_HEADER"),
    },
    {
      id: "power-higher-15kw",
      icon: <PowerIcon />,
      textHeader: t("POWER_HIGHER_15_HEADER"),
    },
  ]

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Typography variant="body.md.medium">
          {values?.supply_status === "light-on"
            ? t("CURRENT_CONTRACTED_POWER")
            : t("POWER_TO_CONTRACT")}{" "}
          <span
            style={{ color: theme.palette.primary.mainOrange, marginLeft: 4 }}>
            *
          </span>
        </Typography>
        <Typography
          sx={{ typography: "body.md.regular", color: "secondary.extraDark" }}
          dangerouslySetInnerHTML={{
            __html:
              values?.supply_status === "light-on"
                ? t("POWER_HELPER")
                : t("WHICH_POWER_HELPER", {
                    url: t("WHICH_POWER_HELPER_URL"),
                  }),
          }}></Typography>
      </Grid>
      <Grid item xs={12}>
        <Chooser
          name="power_question"
          options={options}
          value={values.contract.power_band}
          handleChange={handlePowerQuestion}
        />
      </Grid>
      {values.contract.power_band === "power-lower-15kw" ? (
        <Grid item xs={12}>
          <Grid container spacing={2}>
            <Grid item>
              <HelperText
                helperText={
                  <a
                    href={t("POWER_LOWER_15_HELPER_URL")}
                    target="_blank"
                    rel="noopener noreferrer">
                    {t("POWER_LOWER_15_HELPER")}
                  </a>
                }
              />
            </Grid>
            <Grid item>
              <PowerInputs
                name="contract.powers_kw_by_period"
                numInputs={2}
                {...props}
                values={values?.contract?.powers_kw_by_period}
                supply_status={values?.supply_status}
                errors={errors?.contract?.powers_kw_by_period}
                touched={touched?.contract}
              />
            </Grid>
          </Grid>
        </Grid>
      ) : null}
      {values.contract.power_band === "power-higher-15kw" ? (
        <Grid item xs={12}>
          <Grid container spacing={2}>
            <Grid item>
              <HelperText
                helperText={
                  <a
                    href={t("POWER_HIGHER_15_HELPER_URL")}
                    target="_blank"
                    rel="noopener noreferrer">
                    {t("POWER_HIGHER_15_HELPER")}
                  </a>
                }
              />
            </Grid>
            <Grid item>
              <PowerInputs
                name="contract.powers_kw_by_period"
                numInputs={6}
                {...props}
                values={values?.contract?.powers_kw_by_period}
                supply_status={values?.supply_status}
                errors={errors?.contract?.powers_kw_by_period}
                touched={touched?.contract}
              />
            </Grid>
          </Grid>
        </Grid>
      ) : null}
    </Grid>
  )
}
export default Powers
