import { useEffect, useMemo, useRef, useState } from "react"
import { GlobalHotKeys } from "react-hotkeys"
import { useParams, useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"

import SendIcon from "@mui/icons-material/Send"
import Alert from "@mui/material/Alert"
import Box from "@mui/material/Box"
import Button from "@mui/material/Button"
import CircularProgress from "@mui/material/CircularProgress"
import Container from "@mui/material/Container"
import Grid from "@mui/material/Grid"
import Paper from "@mui/material/Paper"
import Typography from "@mui/material/Typography"
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs"
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider"

import { Form, Formik } from "formik"
import * as Yup from "yup"

import Loading from "../components/Loading"
import NextButton from "../components/OldComponents/Buttons/NextButton"
import PrevButton from "../components/OldComponents/Buttons/PrevButton"
import DisplayFormikState from "../components/OldComponents/DisplayFormikState"
import DropDownMenu from "../components/OldComponents/DropDownMenu"
import {
  useSyncDayjsLanguage,
  useSyncLanguage,
} from "../hooks/useTranslateOptions"
import { canChangeContractTariff, changeContractTariff } from "../services/api"
import { checkIsTariff20, checkIsTariff30 } from "../services/utils"
import Success from "./Success"
import { tariffChangeConfig } from "./TariffChange/tariffChange.config"
import TariffChangeContractDetails from "./TariffChange/TariffChangeContractDetails"
import tariffChangeErrorText from "./TariffChange/tariffChangeError"
import Failure from "./TariffChange/TariffChangeFailure"
import TariffChangeInfo from "./TariffChange/TariffChangeInfo"
import TariffChangeReview from "./TariffChange/TariffChangeReview"

const MAX_STEP_NUMBER = 3

const keyMap = {
  SAMPLE_DATA: "ctrl+shift+1",
  SHOW_INSPECTOR: "ctrl+shift+d",
}

const TariffChange = (props) => {
  const { t, i18n } = useTranslation()

  const { token, checkEnabled = true, isIndexedPilotOngoing = false } = props
  const {
    language,
    pricelistType: routePricelistType,
    targetTariffName: routeTargetTariffName,
  } = useParams()
  const [searchParams] = useSearchParams()
  const pricelistType =
    routePricelistType ??
    props.pricelist_type ??
    props.pricelistType ??
    searchParams.get("pricelist_type")
  const targetTariffName =
    routeTargetTariffName ??
    props.targetTariffName ??
    searchParams.get("target_tariff_name")
  const config = Object.hasOwn(tariffChangeConfig, pricelistType)
    ? tariffChangeConfig[pricelistType]
    : null
  const hasTarget = Boolean(config && targetTariffName?.trim())
  const requiresPilotTerms = Boolean(
    config?.pilotTermsField && isIndexedPilotOngoing,
  )
  const contractJSON = useMemo(() => {
    if (props.contract?.name) return props.contract
    return JSON.parse(
      document.getElementById("contract-data")?.textContent || "{}",
    )
  }, [props.contract])

  const [showInspector, setShowInspector] = useState(false)
  const [activeStep, setActiveStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState(false)
  const [result, setResult] = useState(false)
  const [targetTariff, setTargetTariff] = useState(null)
  const [loadingTariff, setLoadingTariff] = useState(checkEnabled && hasTarget)
  const isTariff20 = checkIsTariff20(contractJSON.tariff)
  const isTariff30 = checkIsTariff30(contractJSON.tariff)
  const [kCoefficient, setKCoefficient] = useState("")
  const submissionVersion = useRef(0)

  const handlers = {
    SHOW_INSPECTOR: () => {
      setShowInspector(!showInspector)
    },
  }

  const sectionsJson = useMemo(() => {
    let sectionsJson = [
      {
        title: t("GENERAL_CONDITIONS"),
        text: t("GENERAL_CONDITIONS_TEXT"),
      },
    ]

    if (config?.specificTermsField) {
      sectionsJson.push(
        {
          title: t("INDEXED_SPECIFIC_CONDITIONS"),
          text: t("INDEXED_SPECIFIC_CONDITIONS_TEXT"),
        },
        {
          title: t("INDEXED_MARGE"),
          text: t("INDEXED_MARGE_TEXT", { kCoefficient: kCoefficient }),
        },
      )
    }

    sectionsJson.push(
      {
        title: t("CONTRACT_DURATION"),
        text: t("CONTRACT_DURATION_TEXT", {
          tariff: targetTariff,
          interpolation: { escapeValue: true },
        }),
      },
      { title: t("DISMISSAL"), text: t("DISMISSAL_TEXT") },
      {
        title: t("PERSONAL_DATA_PROTECTION"),
        text: t("PERSONAL_DATA_PROTECTION_TEXT"),
      },
    )

    return sectionsJson
  }, [config, t, kCoefficient, targetTariff])

  const initialValues = {
    terms_accepted: false,
    particular_contract_terms_accepted: false,
    pilot_terms_accepted: false,
  }

  const nextStep = (props) => {
    const next = activeStep + 1
    const last = MAX_STEP_NUMBER
    props.validateForm().then((errors) => {
      if (Object.keys(errors).length === 0) {
        setActiveStep(Math.min(next, last))
        props.setTouched({})
      }
    })
  }

  const prevStep = (props) => {
    const prev = activeStep - 1
    setActiveStep(Math.max(0, prev))

    if (completed) {
      setCompleted(false)
      setError(false)
    }
    props.submitForm().then(() => {
      props.validateForm()
      props.setTouched({})
    })
  }

  const handlePost = (data) => {
    const version = ++submissionVersion.current
    let params = {
      token: token,
      target_tariff_name: targetTariffName,
      general_contract_terms_accepted: data.terms_accepted,
      particular_contract_terms_accepted:
        data.particular_contract_terms_accepted,
    }

    if (config.specificTermsField) {
      params[config.specificTermsField] = data.terms_accepted
    }
    if (requiresPilotTerms) {
      params[config.pilotTermsField] = data.pilot_terms_accepted
    }

    setLoading(true)
    changeContractTariff(params)
      .then((response) => {
        if (version !== submissionVersion.current) return
        setLoading(false)
        setCompleted(true)
        setResult(response)
      })
      .catch((error) => {
        if (version !== submissionVersion.current) return
        setLoading(false)
        setCompleted(true)
        const errorResp = error?.response?.data?.error
          ? error?.response?.data?.error
          : { code: "UNEXPECTED_ERROR" }
        setError(errorResp)
      })
  }

  // TODO: new-tariff: call the endpoint with all available tariffs!
  // More context: OV give us tariff and only show old tariff with this method, new tariff give us webforms backend
  // Parlar-ho amb Eli, el nom ha de ser traduible? Fins a quin punt? Si només traduim el "nom simplificat --> indexada, periodes" seria igual que en la contractació
  const getCommercialName = (tariff) => {
    let tariff_mapping = {
      "2.0TD_SOM": t("TAR_20TD_SOM"),
      "2.0TD_SOM_INSULAR": t("TAR_20TD_SOM_INSULAR"),
      "3.0TD_SOM": t("TAR_30TD_SOM"),
      "3.0TD_SOM_INSULAR": t("TAR_30TD_SOM_INSULAR"),
      "6.0TD_SOM": t("TAR_60TD_SOM"),
      "6.0TD_SOM_INSULAR": t("TAR_60TD_SOM_INSULAR"),
      "Indexada 2.0TD Península 2024": t("TAR_INDEXADA_20TD_PENINSULA"),
      "Indexada 2.0TD Canàries 2024": t("TAR_INDEXADA_20TD_CANARIES"),
      "Indexada 2.0TD Balears 2024": t("TAR_INDEXADA_20TD_BALEARS"),
      "Indexada 3.0TD Península 2024": t("TAR_INDEXADA_30TD_PENINSULA"),
      "Indexada 3.0TD Canàries 2024": t("TAR_INDEXADA_30TD_CANARIES"),
      "Indexada 3.0TD Balears 2024": t("TAR_INDEXADA_30TD_BALEARS"),
      "Indexada 6.1TD Peninsula 2024": t("TAR_INDEXADA_61TD_PENINSULA"),
      "Indexada 6.1TD Canàries 2024": t("TAR_INDEXADA_61TD_CANARIES"),
      "Indexada 6.1TD Balears 2024": t("TAR_INDEXADA_61TD_BALEARS"),
      "Indexada Empresa Península 2024": t("TAR_INDEXADA_EMPRESA_PENINSULA"),
      "Indexada Empresa Canàries 2024": t("TAR_INDEXADA_EMPRESA_CANARIES"),
      "Indexada Empresa Balears 2024": t("TAR_INDEXADA_EMPRESA_BALEARS"),
      "Indexada 2.0TD Península": t("TAR_INDEXADA_20TD_PENINSULA"),
      "Indexada 2.0TD Canàries": t("TAR_INDEXADA_20TD_CANARIES"),
      "Indexada 2.0TD Balears": t("TAR_INDEXADA_20TD_BALEARS"),
      "Indexada 3.0TD Península": t("TAR_INDEXADA_30TD_PENINSULA"),
      "Indexada 3.0TD Canàries": t("TAR_INDEXADA_30TD_CANARIES"),
      "Indexada 3.0TD Balears": t("TAR_INDEXADA_30TD_BALEARS"),
      "Indexada 6.1TD Peninsula": t("TAR_INDEXADA_61TD_PENINSULA"),
      "Indexada 6.1TD Canàries": t("TAR_INDEXADA_61TD_CANARIES"),
      "Indexada 6.1TD Balears": t("TAR_INDEXADA_61TD_BALEARS"),
      "Indexada Empresa Península": t("TAR_INDEXADA_EMPRESA_PENINSULA"),
      "Indexada Empresa Canàries": t("TAR_INDEXADA_EMPRESA_CANARIES"),
      "Indexada Empresa Balears": t("TAR_INDEXADA_EMPRESA_BALEARS"),
    }

    return tariff_mapping[tariff] || tariff
  }

  useEffect(() => {
    let active = true
    submissionVersion.current += 1
    setLoading(false)
    setError(false)
    setTargetTariff(null)
    setActiveStep(0)
    setCompleted(false)
    setResult(false)
    setKCoefficient("")
    if (!hasTarget || !checkEnabled) {
      setLoadingTariff(false)
      return () => {
        active = false
        submissionVersion.current += 1
      }
    }
    setLoadingTariff(true)
    canChangeContractTariff(token, targetTariffName)
      .then((response) => {
        if (!active) return
        if (!response?.data?.target_tariff) {
          setError({ code: "UNEXPECTED_ERROR" })
          return
        }
        setTargetTariff(response.data.target_tariff)
        setKCoefficient(response.data.k_coefficient_eurkwh)
      })
      .catch((error) => {
        if (active)
          setError(error?.response?.data?.error || { code: "UNEXPECTED_ERROR" })
      })
      .finally(() => {
        if (active) setLoadingTariff(false)
      })
    return () => {
      active = false
      submissionVersion.current += 1
    }
  }, [
    checkEnabled,
    contractJSON.name,
    hasTarget,
    pricelistType,
    targetTariffName,
    token,
  ])

  useSyncLanguage(language)

  useSyncDayjsLanguage(language)

  const validationSchemas = [
    Yup.object().shape({}),
    Yup.object().shape({}),
    Yup.object().shape({
      terms_accepted: Yup.bool()
        .required(t("UNACCEPTED_TERMS"))
        .oneOf([true], t("UNACCEPTED_TERMS")),
      particular_contract_terms_accepted: Yup.bool()
        .required(t("UNACCEPTED_TERMS"))
        .oneOf([true], t("UNACCEPTED_TERMS")),
      pilot_terms_accepted: requiresPilotTerms
        ? Yup.bool()
            .required(t("UNACCEPTED_TERMS"))
            .oneOf([true], t("UNACCEPTED_TERMS"))
        : Yup.bool().notRequired(),
    }),
  ]

  if (!contractJSON.name || !contractJSON.cups) {
    return (
      <Alert severity="error">
        <Typography
          variant="pagesubtitle"
          dangerouslySetInnerHTML={{
            __html: t("TARIFF_CHANGE_NOT_AVAILABLE"),
          }}
        />
      </Alert>
    )
  }

  if (!hasTarget)
    return (
      <Alert severity="error">
        {t(
          pricelistType && !config
            ? "TARIFF_CHANGE_UNSUPPORTED_TYPE"
            : "TARIFF_CHANGE_TARGET_REQUIRED",
        )}
      </Alert>
    )

  if (loadingTariff) return <Loading />

  const lesserErrors = [
    "OPEN_CASES",
    "STATE_CONFLICT",
    "PENDING_CONTRACT_MODIFICATION",
    "CUSTOM_TARIFF",
  ]

  if (checkEnabled && !targetTariff)
    if (activeStep !== 0 || !lesserErrors.includes(error?.code))
      return (
        <GlobalHotKeys handlers={handlers} keyMap={keyMap}>
          <Failure error={error} showHeader={false} />
        </GlobalHotKeys>
      )

  const translatedUrls = {
    url_general_conditions: t("GENERAL_CONDITIONS_URL"),
    url_specific_conditions: t("INDEXED_SPECIFIC_CONDITIONS_URL"),
    url_indexada_help: t("TARIFF_INDEXED_HELP_URL"),
    url_tariff_index_characteristics: isTariff20
      ? t("TARIFF_CHARACTERISTICS_INDEX_20_URL")
      : isTariff30
        ? t("TARIFF_CHARACTERISTICS_INDEX_30_URL")
        : t("TARIFF_CHARACTERISTICS_INDEX_6_URL"),
    url_tariff_characteristics: isTariff20
      ? t("TARIFF_CHARACTERISTICS_20_URL")
      : isTariff30
        ? t("TARIFF_CHARACTERISTICS_30_URL")
        : t("TARIFF_CHARACTERISTICS_6_URL"),
    url_tariff_web: isTariff20
      ? t("TARIFF_WEB_URL")
      : isTariff30
        ? t("TARIFF_WEB_30_URL")
        : t("TARIFF_WEB_6_URL"),
  }

  const importantInfoBody = (
    <Box
      dangerouslySetInnerHTML={{
        __html: t(
          config.importantInfo[
            isTariff20 ? "2.0TD" : isTariff30 ? "3.0TD" : "6.1TD"
          ],
          {
            ...translatedUrls,
            tariff: targetTariff || targetTariffName,
            interpolation: { escapeValue: true },
          },
        ),
      }}
    />
  )

  const introBody = error ? (
    <Alert severity="error">
      {" "}
      {tariffChangeErrorText(t, error?.code, error?.data)}{" "}
    </Alert>
  ) : (
    <Box
      dangerouslySetInnerHTML={{
        __html: t(`${config.translationPrefix}_INTRO_BODY`, {
          ...translatedUrls,
          tariff: targetTariff || targetTariffName,
          interpolation: { escapeValue: true },
        }),
      }}
    />
  )

  // TODO: new-tariff: api gets priceList name. Avoid getCommercialName helper
  const currentTariff = getCommercialName(contractJSON.tariff)

  return (
    <>
      <GlobalHotKeys handlers={handlers} keyMap={keyMap}>
        <LocalizationProvider
          dateAdapter={AdapterDayjs}
          adapterLocale={i18n.language}>
          <Grid container display="flex" justifyContent="space-between">
            <Grid item xs={8}>
              <Formik
                key={`${contractJSON.name}:${pricelistType}:${targetTariffName}`}
                onSubmit={() => {}}
                enableReinitialize
                initialValues={initialValues}
                validationSchema={validationSchemas[activeStep]}
                validateOnMount={true}>
                {(formikProps) => (
                  <>
                    <Form
                      id="tariffChangeForm"
                      method="POST"
                      noValidate
                      autoComplete="off">
                      <Container
                        sx={{
                          backgroundColor: "background.third",
                          color: "primary",
                        }}
                        maxWidth="lg"
                        disableGutters={true}>
                        {!completed && (
                          <>
                            {activeStep !== 2 ? (
                              <TariffChangeContractDetails
                                {...formikProps.values}
                                contract={contractJSON.name}
                                currentTariff={currentTariff}
                                targetTariff={
                                  targetTariff ||
                                  (!checkEnabled ? targetTariffName : null)
                                }
                              />
                            ) : null}

                            {activeStep === 0 ? (
                              <TariffChangeInfo
                                desc={introBody}
                                {...formikProps}
                              />
                            ) : null}
                            {activeStep === 1 ? (
                              <TariffChangeInfo
                                title={t("TARIFF_CHANGE_INTRO_TITLE")}
                                desc={importantInfoBody}
                                {...formikProps}
                              />
                            ) : null}
                            {activeStep === 2 ? (
                              <TariffChangeReview
                                isTariff20={isTariff20}
                                pricelistType={pricelistType}
                                requiresPilotTerms={requiresPilotTerms}
                                targetTariff={targetTariff || targetTariffName}
                                contractValues={contractJSON}
                                {...formikProps}
                              />
                            ) : null}
                            <Box mx={0} mt={2} mb={3}>
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  pt: "0.25rem",
                                }}>
                                {result?.contract_number === undefined && (
                                  <PrevButton
                                    disabled={activeStep === 0 || loading}
                                    onClick={() => prevStep(formikProps)}
                                    title={t("PREV")}
                                  />
                                )}
                                {activeStep < MAX_STEP_NUMBER - 1 ? (
                                  <NextButton
                                    disabled={error}
                                    onClick={() => nextStep(formikProps)}
                                    title={t("NEXT")}
                                  />
                                ) : (
                                  !completed && (
                                    <Button
                                      data-cy="submit"
                                      disableElevation
                                      type="button"
                                      sx={{
                                        backgroundColor: "primary.extraLight",
                                        color: "primary.main",
                                        "&:hover": {
                                          color: "primary.extraLight",
                                          backgroundColor: "primary.main",
                                        },
                                      }}
                                      id="tariff-change-submit"
                                      variant="contained"
                                      endIcon={
                                        loading ? (
                                          <CircularProgress size={24} />
                                        ) : (
                                          <SendIcon />
                                        )
                                      }
                                      disabled={
                                        loading ||
                                        !formikProps.isValid ||
                                        !formikProps.values.terms_accepted ||
                                        !formikProps.values
                                          .particular_contract_terms_accepted ||
                                        (requiresPilotTerms &&
                                          !formikProps.values
                                            .pilot_terms_accepted)
                                      }
                                      onClick={async () => {
                                        const errors =
                                          await formikProps.validateForm()
                                        if (Object.keys(errors).length === 0)
                                          handlePost(formikProps.values)
                                      }}>
                                      {t("TARIFF_CHANGE_SUBMIT_BUTTON_TEXT")}
                                    </Button>
                                  )
                                )}
                              </Box>
                            </Box>
                          </>
                        )}

                        {completed && (
                          <Paper
                            elevation={0}
                            sx={{
                              padding: "4rem",
                              mt: 0,
                              mb: 4,
                              width: "100%",
                              display: "flex",
                              flexDirection: "column",
                              backgroundColor: "background.default",
                            }}>
                            {result ? (
                              <Success
                                showHeader={false}
                                title={t("TARIFF_CHANGE_SUCCESS_PAGE_TITLE")}
                                subtitle={targetTariff || targetTariffName}
                                description={t(
                                  `${config.translationPrefix}_SUCCESS_PAGE_DESC`,
                                  {
                                    tariff: targetTariff || targetTariffName,
                                    interpolation: { escapeValue: true },
                                  },
                                )}
                              />
                            ) : (
                              <Failure error={error} showHeader={false} />
                            )}
                          </Paper>
                        )}
                      </Container>
                    </Form>
                    {showInspector && <DisplayFormikState {...formikProps} />}
                  </>
                )}
              </Formik>
            </Grid>
            <Grid item xs={3}>
              <DropDownMenu
                title={t("TARIFF_CHANGE_CONTRACT_CHARACTERISTICS")}
                sections={sectionsJson}
              />
            </Grid>
          </Grid>
        </LocalizationProvider>
      </GlobalHotKeys>
    </>
  )
}

export default TariffChange
