import { useTranslation } from "react-i18next"

import Grid from "@mui/material/Grid"
import Typography from "@mui/material/Typography"

import Chooser from "../../../components/Chooser/Chooser"
import InputTitle from "../../../components/InputTitle"
import { CURRENT_HOLDER_CHOICE } from "../../../data/contractConstants"
import { ReceiptIcon } from "../../../data/icons/Icons"

const NewContractHolder = (props) => {
  const { values, setFieldValue } = props
  const { t } = useTranslation()

  const handleHolderQuestion = (value) => {
    setFieldValue("is_current_contract_holder", value)
  }
  const options = [
    {
      id: CURRENT_HOLDER_CHOICE.YES,
      icon: <ReceiptIcon />,
      textHeader: t("PREVIOUS_HOLDER_YES_LABEL"),
      textBody: t("PREVIOUS_HOLDER_YES_DESC"),
    },
    {
      id: CURRENT_HOLDER_CHOICE.NO,
      icon: <ReceiptIcon on={false} />,
      textHeader: t("PREVIOUS_HOLDER_NO_LABEL"),
      textBody: t("PREVIOUS_HOLDER_NO_DESC"),
    },
  ]

  return (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Typography variant="headline4.regular">
          {t("HOLDER_IDENTIFIER_TITLE")}
        </Typography>
      </Grid>
      <>
        <Grid item xs={12}>
          <InputTitle text={t("PREVIUOS_HOLDER_TITLE")} required={true} />
        </Grid>
        <Grid item xs={12}>
          <Chooser
            name="holder-question"
            options={options}
            value={values.is_current_contract_holder}
            handleChange={handleHolderQuestion}
          />
        </Grid>
      </>
    </Grid>
  )
}

export default NewContractHolder
