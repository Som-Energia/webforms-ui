import Grid from "@mui/material/Grid"

import PersonDataJuridical from "../../../components/PersonDataJuridical"
import PersonDataPhysical from "../../../components/PersonDataPhysical"
import { PERSON_TYPE } from "../../../data/contractConstants"

const MemberPersonalData = (props) => {
  const { values, entity = "new_member" } = props

  return (
    <Grid container spacing={4}>
      <Grid item xs={12}>
        {values[entity]?.person_type === PERSON_TYPE.PHYSICAL ? (
          <PersonDataPhysical {...props} entity={entity} />
        ) : (
          <PersonDataJuridical {...props} entity={entity} />
        )}
      </Grid>
    </Grid>
  )
}

export default MemberPersonalData
