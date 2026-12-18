import { useTranslation } from "react-i18next"

import Box from "@mui/material/Box"
import Grid from "@mui/material/Grid"
import Stack from "@mui/material/Stack"
import Typography from "@mui/material/Typography"

export function OtherConceptsSummary() {
  const { t } = useTranslation()

  return (
    <>
      <Grid item xs={12}>
        <Stack
          spacing={2}
          sx={{
            color: "secondary.dark",
          }}>
          <Typography variant="body.xs.regular">
            {t("SUMMARY_OTHER_CONCEPTS_TITLE")}
          </Typography>
          <Box
            component="ul"
            sx={(theme) => theme.typography["body.xs.regular"]}
            dangerouslySetInnerHTML={{
              __html: t("SUMMARY_OTHER_CONCEPTS_BODY"),
            }}></Box>
        </Stack>
      </Grid>
    </>
  )
}
