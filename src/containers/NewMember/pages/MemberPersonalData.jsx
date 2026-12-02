import Grid from "@mui/material/Grid"

import PersonDataJuridical from "../../../components/PersonDataJuridical"
import PersonDataPhysical from "../../../components/PersonDataPhysical"

const MemberPersonalData = (props) => {
  const { values, entity = "new_member" } = props

  return (
    <Grid container spacing={4}>
      <Grid item xs={12}>
        {values[entity]?.person_type === "physic-person" ? (
          <PersonDataPhysical {...props} entity={entity} />
        ) : (
          <PersonDataJuridical {...props} entity={entity} />
        )}
      </Grid>
    </Grid>
  )
}

export default MemberPersonalData
