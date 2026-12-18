import { useNavigate } from "react-router-dom"

import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos"
import AppBar from "@mui/material/AppBar"
import Box from "@mui/material/Box"
import Container from "@mui/material/Container"
import Paper from "@mui/material/Paper"
import Toolbar from "@mui/material/Toolbar"
import Typography from "@mui/material/Typography"

// Initialize i18n translations
import i18n from "../i18n/i18n"

let language = navigator.language
const availableLanguages = Object.keys(i18n?.options?.resources)
if (!availableLanguages.includes(language)) {
  language = "ca"
}
let gurbCode = import.meta.env.VITE_GURB_CODE
const signatureLeadId = import.meta.env.VITE_SIGNATURE_LEAD_ID
const signatureCups = import.meta.env.VITE_SIGNATURE_CUPS

const options = [
  {
    title: "New Contract - Non-member campaign",
    href: `${language}/landing/100parati`,
  },
  {
    title: "New Contract - Periods",
    href: `${language}/formulario-contratacion-periodos`,
  },
  {
    title: "New Contract - Indexed",
    href: `${language}/formulario-contratacion-indexada`,
  },
  {
    title: "New Contract - Solar",
    href: `${language}/formulario-contratacion-solar`,
  },
  {
    title: "New Member - Form",
    href: `${language}/cooperativa/formulario-asociarse`,
  },
  {
    title: "Holder Change",
    href: `${language}/tramits/canvi-titular`,
  },
  {
    title: "Preus indexats diaris",
    href: `${language}/servicios/tendencia-de-los-precios`,
  },
  { title: "Acceptació/Rebuig D1", href: "/d1-detail" },
  {
    title: "Aportació al capital social",
    href: `${language}/aportaciones-capital-social/formulario`,
  },
  { title: "Baixa punt de suministrament", href: "/cancellation" },
  { title: "Confirmament de baixa", href: "/cancellation/confirm" },
  { title: "Modificació contractual", href: "/modify-contract" },
  {
    title: "Modificació de tarifa (destinació explícita)",
    href: "/contract/tariff-modification",
  },
  { title: "Generation kwh", href: "/investments/investments-kwh" },
  {
    title: "Generation kwh - Form",
    href: `${language}/servicios/produccion/generation-kwh-aportaciones`,
  },
  {
    title: "Gurb - Form Requeriments",
    href: `${language}/gurb/${gurbCode}/requirements/`,
  },
  {
    title: "Gurb - Form Participació",
    href: `${language}/gurb/${gurbCode}/join/`,
  },
  {
    title: "Gurb - Pagament contractació social tpv OK",
    href: `${language}/gurb/gurb-url-ok?gurbCode=${gurbCode}`,
  },
  ...(signatureLeadId && signatureCups
    ? [
        {
          title: "Contract - Signaturit standalone",
          href: `${language}/contract/sign/${signatureLeadId}?cups=${signatureCups}`,
        },
      ]
    : []),
  { title: "Pagament OK", href: `${language}/pago-realizado` },
  { title: "Pagament KO", href: `${language}/pago-cancelado` },
]

const Home = (props) => {
  const { version } = props
  const navigate = useNavigate()

  return (
    <Box sx={{ display: "flex", backgroundColor: "secondary.light" }}>
      <AppBar position="fixed" color="inherit">
        <Toolbar>
          <Typography variant="h6">
            webforms-ui
            <Typography
              sx={{
                fontSize: "0.9rem",
                textTransform: "uppercase",
                pl: "10px",
              }}
              variant="body1"></Typography>
          </Typography>
        </Toolbar>
      </AppBar>
      <Container sx={{ flexGrow: 1, padding: 12 }}>
        <Box sx={{ fontSize: "0.85rem", fontWeight: "500" }}>
          Last commit hash: {version}
        </Box>
        {options.map((option) => (
          <Paper
            key={option.href}
            sx={{
              padding: 3,
              mt: 3,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              cursor: "pointer",
              "& h6": {
                fontSize: "1rem",
              },
            }}
            onClick={() => {
              navigate(option.href)
            }}>
            <Typography variant="h6">{option.title}</Typography>
            <ArrowForwardIosIcon />
          </Paper>
        ))}
      </Container>
    </Box>
  )
}

export default Home
