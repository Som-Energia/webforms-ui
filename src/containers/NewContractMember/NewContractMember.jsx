import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react"
import { useParams, useSearchParams } from "react-router-dom"
import { useTranslation } from "react-i18next"

import { Grid2 as Grid } from "@mui/material"
import Box from "@mui/material/Box"
import Container from "@mui/material/Container"
import Typography from "@mui/material/Typography"

import { Formik } from "formik"

import NextButton from "../../components/Buttons/NextButton"
import PrevButton from "../../components/Buttons/PrevButton"
import SubmitButton from "../../components/Buttons/SubmitButton"
import ErrorDialog from "../../components/ErrorDialog/ErrorDialog"
import Loading from "../../components/Loading"
import SomStepper from "../../components/SomStepper/SomStepper"
import Result from "../../containers/Result"
import LoadingContext from "../../context/LoadingContext"
import SummaryContext from "../../context/SummaryContext"
import { MEMBERSHIP_MODE } from "../../data/contractConstants"
import useBackNavigationWarning from "../../hooks/useBackNavigationWarning"
import { usePixelEvent } from "../../hooks/usePixelEvent"
import { useSyncLanguage } from "../../hooks/useTranslateOptions"
import { activateLead, createContractLead } from "../../services/api"
import { newNormalizeContract } from "../../services/newNormalize"
import { keyByValue, NextStep, valueByKey } from "../../services/NextStep"
import Stack from "../../services/Stack"
import {
  NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS,
  NEW_MEMBER_CONTRACT_FORM_SUBSTEPS,
} from "../../services/steps"
import { isCompanyVat } from "../../services/utils"
import MatomoContext from "../../trackers/matomo/MatomoProvider"
import { openExternalPopup } from "../../utils/app.utils"
import RedirectUrl from "../Gurb/components/RedirectUrl/RedirectUrl"
import MemberIdentifier from "../NewMember/pages/MemberIdentifier"
import MemberPersonalData from "../NewMember/pages/MemberPersonalData"
import { buildMemberIdentifierValidations } from "../NewMember/validations/memberIdentifierValidations"
import { buildMemberPersonalDataValidations } from "../NewMember/validations/memberPersonalDataValidations"
import { buildInitialValues } from "./newContractMember.values"
import IdentifyMemberPersonalData from "./pages/IdentifyMemberPersonalData"
import LinkMemberDetails from "./pages/LinkMemberDetails"
import NewContractHolder from "./pages/NewContractHolder"
import NewContractMemberPayment from "./pages/NewContractMemberPayment"
import NewContractMemberPower from "./pages/NewContractMemberPower"
import NewContractMemberQuestion from "./pages/NewContractMemberQuestion"
import NewContractMemberSelfConsumptionChooser from "./pages/NewContractMemberSelfConsumptionChooser"
import NewContractMemberSelfConsumptionData from "./pages/NewContractMemberSelfConsumptionData"
import { NewContractMemberSignature } from "./pages/NewContractMemberSignature"
import NewContractMemberSummary from "./pages/NewContractMemberSummary"
import NewContractMemberSupplyPoint from "./pages/NewContractMemberSupplyPoint"
import NewContractMemberSupplyPointData from "./pages/NewContractMemberSupplyPointData"
import NewContractMemberVoluntaryDonation from "./pages/NewContractMemberVoluntaryDonation"
import identifyMemberPersonalDataValidations from "./validations/identifyMemberPersonalDataValidations"
import linkMemberValidations from "./validations/linkMemberDetailsValidations"
import newContractHolderValidations from "./validations/newContractHolderValidations"
import newContractMemberPaymentValidations from "./validations/newContractMemberPaymentValidations"
import newContractMemberPowerValidations from "./validations/newContractMemberPowerValidations"
import newContractMemberQuestionValidations from "./validations/newContractMemberQuestionValidations"
import newContractMemberSelfConsumptionDataValidations from "./validations/newContractMemberSelfConsumptionDataValidations"
import newContractMemberSelfConsumptionValidations from "./validations/newContractMemberSelfConsumptionValidations"
import newContractMemberSummaryValidations from "./validations/newContractMemberSummaryValidations"
import newContractMemberSupplyPointDataValidations from "./validations/newContractMemberSupplyPointDataValidations"
import newContractMemberSupplyPointValidations from "./validations/newContractMemberSupplyPointValidations"
import newContractMemberVoluntaryDonationValidations from "./validations/newContractMemberVoluntaryDonationValidations"

const ALERT_STEPS = {
  [MEMBERSHIP_MODE.NEW_MEMBER]: [3, 7],
  [MEMBERSHIP_MODE.EXISTING_MEMBER]: [2, 6],
  [MEMBERSHIP_MODE.SPONSORED]: [2, 6],
}

const holderIdentifierValidations =
  buildMemberIdentifierValidations("contract_holder")
const holderPersonalDataValidations = buildMemberPersonalDataValidations(
  "contract_holder",
  "holder_address",
)

const NewContractMemberForm = (props) => {
  const { triggerEvent } = usePixelEvent()
  const [searchParams] = useSearchParams()
  const { i18n, t } = useTranslation()
  const { language } = useParams()
  const mtm_cid = searchParams.get("mtm_cid")
  const mtm_source = searchParams.get("mtm_source")
  const gurb_id = searchParams.get("gurb_id")
  const owner = searchParams.get("owner")
  const lead_tag = searchParams.get("lead_tag")
  let token = undefined
  const tt = searchParams.get("tt")

  const [redsysURL, setRedsysURL] = useState("")
  const [redsysData, setRedsysData] = useState()
  const formTPV = useRef(null)
  const formContainer = useRef(null)
  const { tariff, specialCampaign, sendSignaturit } = props
  let { initStep } = props

  if (tt === "sponsoredContract") {
    token = searchParams.get("token")
    initStep = isNaN(initStep) ? 2 : Number(initStep)
  }
  const [hasAlert, setHasAlert] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState(false)
  const [showCreateLeadError, setShowCreateLeadError] = useState(false)

  const { loading } = useContext(LoadingContext)
  const { summaryField, setSummaryField } = useContext(SummaryContext)
  const { trackEvent: trackMatomoEvent, pushTag } = useContext(MatomoContext)
  const [sending, setSending] = useState(false)
  const [signatureCompleted, setSignatureCompleted] = useState(false)

  const [initialStep] = useState(initStep ? parseInt(initStep) : 0)
  const [activeStep, setActiveStep] = useState(initialStep)
  const [validationSteps, setValidationSteps] = useState([
    newContractMemberQuestionValidations,
  ])
  const [formSteps, setFormSteps] = useState({})
  const [formStepsName, setFormStepsName] = useState({})
  const [MAX_STEP_NUMBER, setMAX_STEP_NUMBER] = useState(11)
  const [prevSteps] = useState(new Stack())
  const [leadId, setLeadId] = useState()
  useBackNavigationWarning(
    activeStep > 0 && !completed && redsysURL === "",
    t("LEAVE_CONTRACT_FORM_DESCRIPTION"),
  )

  const [gurbCode] = useState(() => searchParams.get("gurb-code"))
  const POP_UP_TIME = 180000
  const ENTERPRISE = "enterprise"
  const DOMESTIC = "domestic"
  const CampaignVAT = import.meta.env.VITE_CAMPAIGN_VAT
  const CampaignNumMember = import.meta.env.VITE_CAMPAIGN_MEMBER_NUMBER

  useSyncLanguage(language)
  const openPopUp = (values) => {
    try {
      const vat =
        values.membership_mode === MEMBERSHIP_MODE.EXISTING_MEMBER
          ? values.existing_member.nif
          : values.contract_holder.nif
      const isCompany = vat ? isCompanyVat(vat) : null
      const param = isCompany === null ? "" : isCompany ? ENTERPRISE : DOMESTIC
      openExternalPopup(param)
    } catch (err) {
      console.error("Error calling function from data-function (popup)", err)
    }
  }
  const formikRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      if (formikRef.current) {
        openPopUp(formikRef.current.values)
      }
    }, POP_UP_TIME)
    return () => clearTimeout(timer)
  }, [activeStep])

  const initialValues = useMemo(
    () =>
      buildInitialValues(i18n.language, {
        pricing_mode: tariff,
        token: token,
      }),
    [i18n.language, tariff, token],
  )

  const validationSchemasLinkMember = [
    newContractMemberQuestionValidations,
    linkMemberValidations,
    newContractMemberSupplyPointValidations(props.socialTariffByPass),
    newContractMemberSupplyPointDataValidations,
    newContractMemberPowerValidations,
    newContractMemberSelfConsumptionValidations,
    newContractMemberSelfConsumptionDataValidations,
    newContractHolderValidations,
    identifyMemberPersonalDataValidations,
    newContractMemberVoluntaryDonationValidations,
    newContractMemberPaymentValidations,
    newContractMemberSummaryValidations,
  ]

  const validationSchemasNewMember = [
    newContractMemberQuestionValidations,
    holderIdentifierValidations,
    holderPersonalDataValidations,
    newContractMemberSupplyPointValidations(props.socialTariffByPass),
    newContractMemberSupplyPointDataValidations,
    newContractMemberPowerValidations,
    newContractMemberSelfConsumptionValidations,
    newContractMemberSelfConsumptionDataValidations,
    newContractHolderValidations,
    newContractMemberVoluntaryDonationValidations,
    newContractMemberPaymentValidations,
    newContractMemberSummaryValidations,
  ]

  const setValidationSchemaAndSteps = (membership_mode) => {
    if (membership_mode === MEMBERSHIP_MODE.NEW_MEMBER) {
      setValidationSteps(validationSchemasNewMember)
      setFormSteps(NEW_MEMBER_CONTRACT_FORM_SUBSTEPS)
      setFormStepsName("NEW_MEMBER_CONTRACT_FORM_SUBSTEPS")
      setMAX_STEP_NUMBER(Object.keys(NEW_MEMBER_CONTRACT_FORM_SUBSTEPS).length)
    } else if (
      membership_mode === MEMBERSHIP_MODE.EXISTING_MEMBER ||
      membership_mode === MEMBERSHIP_MODE.SPONSORED ||
      membership_mode === MEMBERSHIP_MODE.CAMPAIGN
    ) {
      setValidationSteps(validationSchemasLinkMember)
      setFormSteps(NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS)
      setFormStepsName("NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS")
      setMAX_STEP_NUMBER(
        Object.keys(NEW_LINK_MEMBER_CONTRACT_FORM_SUBSTEPS).length,
      )
    } else {
      setValidationSteps(newContractMemberQuestionValidations)
      setFormSteps({})
      setMAX_STEP_NUMBER(11)
    }
  }

  const nextStep = (formikProps) => {
    let next
    if (summaryField !== undefined) {
      if (activeStep === formSteps["IDENTIFY_MEMBER"]) {
        next = activeStep + 1
      } else {
        next = MAX_STEP_NUMBER
        setSummaryField(undefined)
      }
    } else {
      if (activeStep > 0) {
        const stepValue =
          NextStep[formStepsName][keyByValue(formSteps, activeStep)]
        next = valueByKey(formSteps, stepValue, formikProps.values)
      } else {
        next = 1
        if (formikProps.values.membership_mode === MEMBERSHIP_MODE.CAMPAIGN) {
          next = 2
        }
      }
      prevSteps.push(activeStep)
    }

    const last = MAX_STEP_NUMBER
    setActiveStep(Math.min(next, last))
  }

  const prevStep = () => {
    let prev = prevSteps.pop()
    setCompleted(false)
    setActiveStep(Math.max(0, prev))
  }

  const trackEvent = useCallback(
    (event) => {
      if (!owner) {
        trackMatomoEvent(event)
      }
    },
    [owner, trackMatomoEvent],
  )

  const trackSuccess = () => {
    trackMatomoEvent({
      category: "NewContractMember",
      action: "newContractMemberFormOk",
      name: owner
        ? "send-new-contract-member-ok"
        : "send-new-contract-member-ok-owner",
    })
    if (gurb_id) {
      trackMatomoEvent({
        category: "NewContractMember",
        action: "newContractMemberFormOk",
        name: owner
          ? `send-new-contract-member-ok-gurb-${gurb_id}`
          : `send-new-contract-member-ok-gurb-${gurb_id}-owner`,
      })
    }
    if (mtm_cid && mtm_source && language) {
      trackMatomoEvent({
        category: "NewContractMember",
        action: "newContractMemberFormOk",
        name: `success-${language.toUpperCase()}-${mtm_cid}-${mtm_source}`,
      })
    }
    triggerEvent("FormularioCompletado", { status: "ok" })
    pushTag({
      event: "lead",
      componentName: "FormulariContractacio",
    })
  }

  const handleCreateContract = async (values) => {
    if (tt === "sponsoredContract" && !values.token) {
      setShowCreateLeadError(true)
      return
    }

    trackEvent({
      category: "Send",
      action: "sendNewContractMemberClick",
      name: "send-new-contract-member",
    })

    formContainer.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
    setSending(true)
    setSignatureCompleted(false)

    try {
      await newContractMemberQuestionValidations.validate(values)
      // Revalidate the current route, not previously visited or now skipped steps.
      let step =
        tt === "sponsoredContract" ||
        values.membership_mode === MEMBERSHIP_MODE.CAMPAIGN
          ? 2
          : 1
      while (step <= formSteps["SUMMARY"]) {
        await validationSteps[step].validate(values)
        if (step === formSteps["SUMMARY"]) break
        const stepName = keyByValue(formSteps, step)
        step = valueByKey(formSteps, NextStep[formStepsName][stepName], values)
      }
      const data = newNormalizeContract(values, gurbCode, owner, lead_tag, {
        tokenType: tt,
      })
      await createContractLead(data).then((response) => {
        if (response?.state === true) {
          const { redsys_data, lead_id } = response?.data || {}
          const paymentData = redsys_data?.payment_data
          const redsysEndpoint = redsys_data?.redsys_endpoint

          if (redsysEndpoint && paymentData) {
            trackEvent({
              category: "NewContractMember",
              action: "paymentCreated",
              name: "new-contract-member-payment-created",
            })
            setRedsysData({
              redsys_endpoint: redsysEndpoint,
              payment_data: paymentData,
            })
            setRedsysURL(redsysEndpoint)
            setError(false)
          } else if (lead_id && formSteps["SIGNATURE"]) {
            setLeadId(lead_id)
            nextStep({ values })
            setError(false)
          } else {
            setCompleted(true)
            setError(true)
          }
        } else {
          setCompleted(true)
          setError(true)
        }
      })
    } catch (err) {
      setError(true)
      setShowCreateLeadError(true)
      console.error(err)
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    const membership_mode = formikRef.current?.values?.membership_mode
    const alertSteps = ALERT_STEPS[membership_mode] ?? []
    setHasAlert(alertSteps.includes(activeStep))
  }, [activeStep])

  const handleSignatureSuccess = () => {
    if (!leadId) {
      setError(true)
      setCompleted(true)
      return
    }

    setSending(true)
    activateLead(leadId)
      .then(() => {
        trackSuccess()
        setError(false)
      })
      .catch((err) => {
        setError(true)
        console.log(err)
      })
      .finally(() => {
        setCompleted(true)
        setSending(false)
      })
  }

  const handleSignatureCompleted = () => {
    trackEvent({
      category: "NewContractMember",
      action: "signatureCompleted",
      name: "new-contract-member-signature-completed",
    })
    setSignatureCompleted(true)
    handleSignatureSuccess()
  }

  const getStep = (formikProps, sendTrackEvent) => {
    const { values } = formikProps

    const trackProps = { ...formikProps, sendTrackEvent }

    if (values?.membership_mode === MEMBERSHIP_MODE.NEW_MEMBER) {
      if (activeStep === 1) {
        return <MemberIdentifier {...formikProps} entity="contract_holder" />
      } else if (activeStep === 2) {
        return (
          <MemberPersonalData
            {...formikProps}
            entity="contract_holder"
            addressFieldName="holder_address"
          />
        )
      } else if (activeStep === 3) {
        return (
          <NewContractMemberSupplyPoint
            socialTariffByPass={props.socialTariffByPass}
            {...trackProps}
          />
        )
      } else if (activeStep === 4) {
        return <NewContractMemberSupplyPointData {...trackProps} />
      } else if (activeStep === 5) {
        return <NewContractMemberPower {...trackProps} />
      } else if (activeStep === 6) {
        return <NewContractMemberSelfConsumptionChooser {...trackProps} />
      } else if (activeStep === 7) {
        return <NewContractMemberSelfConsumptionData {...formikProps} />
      } else if (activeStep === 8) {
        return <NewContractHolder {...formikProps} />
      } else if (activeStep === 9) {
        return <NewContractMemberVoluntaryDonation {...trackProps} />
      } else if (activeStep === 10) {
        return <NewContractMemberPayment {...trackProps} />
      } else if (activeStep === 11) {
        return (
          <NewContractMemberSummary
            enableSendMailCheckbox={sendSignaturit}
            {...trackProps}
          />
        )
      } else if (activeStep === 12) {
        return (
          <NewContractMemberSignature
            {...formikProps}
            leadId={leadId}
            cups={values?.cups}
            service="contract"
            onSuccess={handleSignatureCompleted}
          />
        )
      }
    } else {
      if (activeStep === 1) {
        return <LinkMemberDetails {...formikProps} />
      } else if (activeStep === 2) {
        return (
          <NewContractMemberSupplyPoint
            socialTariffByPass={props.socialTariffByPass}
            {...trackProps}
          />
        )
      } else if (activeStep === 3) {
        return <NewContractMemberSupplyPointData {...trackProps} />
      } else if (activeStep === 4) {
        return <NewContractMemberPower {...trackProps} />
      } else if (activeStep === 5) {
        return <NewContractMemberSelfConsumptionChooser {...trackProps} />
      } else if (activeStep === 6) {
        return <NewContractMemberSelfConsumptionData {...formikProps} />
      } else if (activeStep === 7) {
        return <NewContractHolder {...formikProps} />
      } else if (activeStep === 8) {
        return <IdentifyMemberPersonalData {...formikProps} holder={true} />
      } else if (activeStep === 9) {
        return <NewContractMemberVoluntaryDonation {...trackProps} />
      } else if (activeStep === 10) {
        return <NewContractMemberPayment {...trackProps} />
      } else if (activeStep === 11) {
        return (
          <NewContractMemberSummary
            enableSendMailCheckbox={sendSignaturit}
            {...trackProps}
          />
        )
      } else if (activeStep === 12) {
        return (
          <NewContractMemberSignature
            {...formikProps}
            leadId={leadId}
            cups={values?.cups}
            service="contract"
            onSuccess={handleSignatureCompleted}
          />
        )
      }
    }
  }

  useEffect(() => {
    formikRef.current.validateForm()
  }, [activeStep])

  useEffect(() => {
    if (redsysURL !== "" && redsysData && formTPV.current) {
      formTPV.current.submit()
    }
  }, [redsysData, redsysURL])

  useEffect(() => {
    if (summaryField !== undefined) {
      setActiveStep(summaryField)
    }
  }, [summaryField])

  useEffect(() => {
    pushTag({
      event: "begin_checkout",
      componentName: "FormulariContractacio",
    })
  }, [])

  useEffect(() => {
    trackEvent({
      category: "NewContractMember",
      action: "setNewContractMemberStep",
      name: `new-contract-member-step-${activeStep}`,
    })
  }, [activeStep, trackEvent])

  const sendTrackEvent = (id) => {
    trackEvent({
      category: "NewContractMember",
      action: "setNewContractMemberStep",
      name: `new-contract-member-step-${id}`,
    })
  }

  const sendTrackInitEvent = useCallback(
    (id) => {
      const track_id = gurb_id ? `${id}-gurb-${gurb_id}` : id
      trackEvent({
        category: "NewContractMember",
        action: "setNewContractMemberStep",
        name: `new-contract-member-step-${track_id}`,
      })
    },
    [gurb_id, trackEvent],
  )

  const customInitialValues = useMemo(() => {
    if (specialCampaign === "NON_MEMBER_CAMPAIGN") {
      return {
        ...initialValues,
        membership_mode: MEMBERSHIP_MODE.CAMPAIGN,
        existing_member: {
          number: CampaignNumMember,
          nif: CampaignVAT,
          member_verified: false,
        },
      }
    }

    if (tt === "sponsoredContract" && initialStep === 2) {
      return {
        ...initialValues,
        membership_mode: MEMBERSHIP_MODE.SPONSORED,
        ...(sendSignaturit ? { send_signature_email: true } : {}),
      }
    }

    if (sendSignaturit) {
      return {
        ...initialValues,
        send_signature_email: true,
      }
    }

    return initialValues
  }, [
    CampaignNumMember,
    CampaignVAT,
    initialValues,
    initialStep,
    specialCampaign,
    sendSignaturit,
    tt,
  ])

  const isSponsoredContractByToken =
    tt === "sponsoredContract" && initialStep === 2
  if (Object.keys(formSteps).length === 0) {
    if (specialCampaign === "NON_MEMBER_CAMPAIGN") {
      setValidationSchemaAndSteps(MEMBERSHIP_MODE.CAMPAIGN)
    } else if (isSponsoredContractByToken) {
      setValidationSchemaAndSteps(MEMBERSHIP_MODE.SPONSORED)
    }
  }

  return (
    <Container
      ref={formContainer}
      data-cy="contract-form"
      aria-label="contract-form"
      maxWidth="md"
      disableGutters={true}
      sx={{
        padding: "2rem",
        backgroundColor: "secondary.white",
        borderRadius: "10px",
      }}>
      <Formik
        innerRef={formikRef}
        initialValues={customInitialValues}
        validationSchema={validationSteps[activeStep]}
        validateOnChange={true}
        validateOnBlur={false}>
        {(formikProps) =>
          sending || (redsysURL !== "" && !completed) ? (
            <Loading description={t("NEW_CONTRACT_SUBMIT_LOADING")} />
          ) : (
            <>
              {activeStep === 0 ? (
                <NewContractMemberQuestion
                  formikProps={formikProps}
                  sendTrackEvent={sendTrackInitEvent}
                  nextStep={nextStep}
                  setValidationSchemaAndSteps={setValidationSchemaAndSteps}
                />
              ) : (
                <>
                  {!completed && (
                    <Box sx={{ marginBottom: hasAlert ? "25px" : "65px" }}>
                      <SomStepper
                        activeStep={activeStep - 1} // because step 0 does not count
                        steps={formSteps}
                      />
                    </Box>
                  )}

                  {!completed && getStep(formikProps, sendTrackEvent)}

                  {!completed && (
                    <Grid
                      container
                      direction="row-reverse"
                      rowSpacing={2}
                      sx={{
                        marginTop: "2rem",
                        justifyContent: redsysURL ? "center" : "space-between",
                        alignItems: "center",
                      }}>
                      {activeStep !== initialStep && (
                        <Grid item size={{ sm: 2, xs: 12 }}>
                          <PrevButton
                            disabled={
                              summaryField !== undefined ||
                              activeStep === formSteps["SIGNATURE"]
                            }
                            onClick={() => prevStep()}>
                            {t("PREV")}
                          </PrevButton>
                        </Grid>
                      )}
                      <Grid item size={{ sm: 2, xs: 12 }} order={-1}>
                        {activeStep === formSteps["SUMMARY"] ? (
                          <SubmitButton
                            disabled={loading || !formikProps.isValid}
                            onClick={() =>
                              handleCreateContract(formikProps.values)
                            }>
                            {t("NEXT")}
                          </SubmitButton>
                        ) : activeStep === formSteps["SIGNATURE"] ? (
                          <SubmitButton
                            disabled={loading || !signatureCompleted}
                            onClick={() => handleSignatureSuccess()}>
                            {gurbCode ? t("GURB_NEXT_PAYMENT") : t("FINISH")}
                          </SubmitButton>
                        ) : (
                          <NextButton
                            disabled={
                              loading ||
                              !formikProps.isValid ||
                              activeStep === MAX_STEP_NUMBER
                            }
                            onClick={() => nextStep(formikProps)}>
                            {t("NEXT")}
                          </NextButton>
                        )}
                      </Grid>
                    </Grid>
                  )}

                  {showCreateLeadError && (
                    <>
                      <ErrorDialog
                        severity="error"
                        onClose={() => setShowCreateLeadError(false)}
                        descriptions={[
                          t("NEW_MEMBER_CONTRACT_ERROR_TITLE"),
                          t("NEW_MEMBER_CONTRACT_ERROR_DESC"),
                        ]}
                      />
                    </>
                  )}

                  {completed && (
                    <Box sx={{ mt: 2 }}>
                      {gurbCode && !error && (
                        <RedirectUrl
                          title={t("GURB_REDIRECT_WHEN_CONTRACT_SUCCESS_TITLE")}
                          description={t(
                            "GURB_REDIRECT_WHEN_CONTRACT_SUCCESS_DESCRIPTION",
                          )}
                          url={t(
                            "GURB_REDIRECT_WHEN_CONTRACT_SUCCESS_BUTTON_URL",
                            { gurbCode, language: i18n.language },
                          )}
                          buttonText={t(
                            "GURB_REDIRECT_WHEN_CONTRACT_SUCCESS_BUTTON_TEXT",
                          )}
                        />
                      )}

                      {!gurbCode && (
                        <Result
                          mode={!error ? "success" : "failure"}
                          title={
                            !error
                              ? t("NEW_MEMBER_CONTRACT_SUCCESS_TITLE")
                              : t("NEW_MEMBER_CONTRACT_ERROR_TITLE")
                          }>
                          <Typography
                            sx={{
                              color: "secondary.extraDark",
                              textAlign: "center",
                            }}
                            dangerouslySetInnerHTML={{
                              __html: !error
                                ? formikProps.values.membership_mode ===
                                  MEMBERSHIP_MODE.NEW_MEMBER
                                  ? t("NEW_MEMBER_CONTRACT_SUCCESS_DESC")
                                  : t("NEW_CONTRACT_SUCCESS_DESC")
                                : t("NEW_MEMBER_CONTRACT_ERROR_DESC"),
                            }}
                          />
                        </Result>
                      )}
                    </Box>
                  )}
                </>
              )}
            </>
          )
        }
      </Formik>

      {redsysData && redsysData.redsys_endpoint && redsysData.payment_data && (
        <form ref={formTPV} action={redsysData.redsys_endpoint} method="POST">
          {Object.keys(redsysData.payment_data).map((key) => (
            <input
              key={key}
              type="hidden"
              name={key}
              value={redsysData.payment_data[key]}
            />
          ))}
        </form>
      )}
    </Container>
  )
}

export default NewContractMemberForm
