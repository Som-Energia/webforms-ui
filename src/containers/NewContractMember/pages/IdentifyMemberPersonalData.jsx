import { useTranslation } from "react-i18next"

import Grid from "@mui/material/Grid"
import Typography from "@mui/material/Typography"

import NifCif from "../../../components/NifCif/NifCif"
import PersonDataJuridical from "../../../components/PersonDataJuridical"
import PersonDataPhysical from "../../../components/PersonDataPhysical"
import { PERSON_TYPE } from "../../../data/contractConstants"

const IdentifyMemberPersonalData = (props) => {
  const {
    values,
    holder = false,
    entity = "contract_holder",
    addressFieldName = "holder_address",
  } = props
  const { t } = useTranslation()

  return (
    <Grid container spacing={4}>
      <Grid item xs={12}>
        <Typography variant="headline3">
          {holder ? t("HOLDER_PERSONAL_DATA") : t("MEMBER_PAGE_PERSONAL_DATA")}
        </Typography>
      </Grid>
      <Grid item xs={12}>
        <NifCif {...props} entity={entity} holder={true} />
      </Grid>
      <Grid item xs={12}>
        {values[entity]?.person_type === PERSON_TYPE.PHYSICAL ? (
          <PersonDataPhysical
            {...props}
            title={false}
            entity={entity}
            addressFieldName={addressFieldName}
          />
        ) : values[entity]?.person_type === PERSON_TYPE.LEGAL ? (
          <PersonDataJuridical
            {...props}
            title={false}
            entity={entity}
            addressFieldName={addressFieldName}
          />
        ) : null}
      </Grid>
    </Grid>
  )
}
export default IdentifyMemberPersonalData
