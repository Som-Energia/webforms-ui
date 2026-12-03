import { useTranslation } from "react-i18next"

import Checkbox from "@mui/material/Checkbox"
import FormControlLabel from "@mui/material/FormControlLabel"
import Grid from "@mui/material/Grid"

import AlertBox from "../../../../../components/AlertBox/AlertBox"

export function SendSignaturitCheckbox(props) {
  const { checked, onChange } = props
  const { t } = useTranslation()

  const handleCheckboxChange = async (event) => {
    onChange(Boolean(event.target.checked))
  }

  return (
    <>
      <Grid item xs={12}>
        <AlertBox
          textAlign="left"
          id="signature_info_alert"
          severity={"warning"}
          variant={"body.md.regular"}>
          <FormControlLabel
            control={
              <Checkbox
                data-cy="sendSignaturit"
                checked={checked}
                onChange={(event) => {
                  handleCheckboxChange(event)
                }}
              />
            }
            label={
              <span style={{ display: "inline-block" }}>
                <label
                  style={{ display: "inline" }}
                  dangerouslySetInnerHTML={{
                    __html: t("SEND_SIGNATURIT"),
                  }}
                />
              </span>
            }
          />
        </AlertBox>
      </Grid>
    </>
  )
}
