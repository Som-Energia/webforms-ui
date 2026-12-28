import { useContext, useEffect, useMemo, useRef, useState } from "react"
import { useParams } from "react-router-dom"
import { useTranslation } from "react-i18next"

import { Grid2 as Grid } from "@mui/material"
import Box from "@mui/material/Box"
import Container from "@mui/material/Container"
import Typography from "@mui/material/Typography"

import { Formik } from "formik"

import NextButton from "../../components/Buttons/NextButton"
import PrevButton from "../../components/Buttons/PrevButton"
import SubmitButton from "../../components/Buttons/SubmitButton"
import Loading from "../../components/Loading"
import SomStepper from "../../components/SomStepper/SomStepper"
import LoadingContext from "../../context/LoadingContext"
import SummaryContext from "../../context/SummaryContext"
import useBackNavigationWarning from "../../hooks/useBackNavigationWarning"
import { useSyncLanguage } from "../../hooks/useTranslateOptions"
import { createHolderChangeRequest, executeRequest } from "../../services/api"
import { newNormalizeHolderChange } from "../../services/newNormalize"
import { keyByValue, NextStep, valueByKey } from "../../services/NextStep"
import Stack from "../../services/Stack"
import { NEW_HOLDER_CHANGE_FORM_SUBSTEPS } from "../../services/steps"
import MatomoContext from "../../trackers/matomo/MatomoProvider"
import IdentifyMemberPersonalData from "../NewContractMember/pages/IdentifyMemberPersonalData"
import NewContractMemberPayment from "../NewContractMember/pages/NewContractMemberPayment"
import { NewContractMemberSignature } from "../NewContractMember/pages/NewContractMemberSignature"
import NewContractMemberVoluntaryDonation from "../NewContractMember/pages/NewContractMemberVoluntaryDonation"
import { buildIdentifyMemberPersonalDataValidations } from "../NewContractMember/validations/identifyMemberPersonalDataValidations"
import { buildNewContractMemberPaymentValidations } from "../NewContractMember/validations/newContractMemberPaymentValidations"
import newContractMemberVoluntaryDonationValidations from "../NewContractMember/validations/newContractMemberVoluntaryDonationValidations"
import Result from "../Result"
import { buildInitialValues } from "./newHolderChange.values"
import HolderIdentifier from "./pages/HolderIdentifier"
import NewHolderChangeEspecialCases from "./pages/NewHolderChangeEspecialCases"
import NewHolderChangeMemberQuestion from "./pages/NewHolderChangeMemberQuestion"
import NewHolderChangeSummary from "./pages/NewHolderChangeSummary"
import NewHolderChangeSupplyPoint from "./pages/NewHolderChangeSupplyPoint"
import holderIdentifierValidations from "./validations/holderIdentifierValidations"
import newHolderChangeEspecialCasesValidations from "./validations/newHolderChangeEspecialCasesValidations"
import newHolderChangeMemberQuestionValidations from "./validations/newHolderChangeMemberQuestionValidations"
import newHolderChangeSummaryValidations from "./validations/newHolderChangeSummaryValidations"
import newHolderChangeSupplyPointValidations from "./validations/newHolderChangeSupplyPointValidations"

const MAX_STEP_NUMBER = Object.keys(NEW_HOLDER_CHANGE_FORM_SUBSTEPS).length - 1
const holderPersonalDataValidations =
  buildIdentifyMemberPersonalDataValidations("new_member", "address")
const holderPaymentValidations =
  buildNewContractMemberPaymentValidations("new_member")

const NewHolderChangeForm = () => {
  const { i18n, t } = useTranslation()
  const { language } = useParams()
  const [sending, setSending] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [error, setError] = useState(false)
  const [redsysURL, setRedsysURL] = useState("")
  const [redsysData, setRedsysData] = useState()
  const formTPV = useRef(null)
  const formContainer = useRef(null)
  const [requestId, setRequestId] = useState()
  const { loading } = useContext(LoadingContext)
  const [signatureCompleted, setSignatureCompleted] = useState(false)
  const { summaryField, setSummaryField } = useContext(SummaryContext)
  const { trackEvent } = useContext(MatomoContext)

  const [activeStep, setActiveStep] = useState(0)
  const [prevSteps] = useState(new Stack())

  useBackNavigationWarning(
    activeStep > 0 && !completed && redsysURL === "",
    t("LEAVE_CONTRACT_FORM_DESCRIPTION"),
  )

  useSyncLanguage(language)

  const initialValues = useMemo(
    () => buildInitialValues(i18n.language),
    [i18n.language],
  )

  const validationSchemas = [
    newHolderChangeSupplyPointValidations,
    newHolderChangeMemberQuestionValidations,
    holderIdentifierValidations,
    holderPersonalDataValidations,
    newHolderChangeEspecialCasesValidations,
    newContractMemberVoluntaryDonationValidations,
    holderPaymentValidations,
    newHolderChangeSummaryValidations,
  ]

  const trackSuccess = () => {
    trackEvent({
      category: "holderChange",
      action: "holderChangeFormOk",
      name: "send-holder-change-ok",
    })
  }

  const sendTrackEvent = (id) => {
    trackEvent({
      category: "holderChange",
      action: "setHolderChangeStep",
      name: `holder-change-step-${id}`,
    })
  }

  const nextStep = (formikProps) => {
    let next
    if (summaryField !== undefined) {
      next = NEW_HOLDER_CHANGE_FORM_SUBSTEPS["SUMMARY"]
      setSummaryField(undefined)
    } else {
      const stepValue =
        NextStep.NEW_HOLDER_CHANGE_FORM_SUBSTEPS[
          keyByValue(NEW_HOLDER_CHANGE_FORM_SUBSTEPS, activeStep)
        ]
      next = valueByKey(
        NEW_HOLDER_CHANGE_FORM_SUBSTEPS,
        stepValue,
        formikProps.values,
      )
      prevSteps.push(activeStep)
    }
    const last = MAX_STEP_NUMBER
    setActiveStep(Math.min(next, last))
  }

  const prevStep = () => {
    const prev = prevSteps.pop()
    setActiveStep(Math.max(0, prev))
  }

  const handleSignatureSuccess = async (cups) => {
    if (!requestId) {
      setError(true)
      setCompleted(true)
      return
    }

    setSending(true)

    executeRequest(requestId, cups)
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
  const handleSignatureCompleted = (cups) => {
    trackEvent({
      category: "HolderChange",
      action: "signatureCompleted",
      name: "holder-change-signature-completed",
    })
    setSignatureCompleted(true)
    handleSignatureSuccess(cups)
  }

  const handleCreateContract = async (values) => {
    trackEvent({
      category: "Send",
      action: "sendHolderChangeClick",
      name: "send-holder-change",
    })

    formContainer.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
    setSending(true)
    setSignatureCompleted(false)

    const data = newNormalizeHolderChange(values)
    await createHolderChangeRequest(data)
      .then((response) => {
        if (response?.state === true) {
          const { redsys_data, lead_id } = response?.data || {}
          const paymentData = redsys_data?.payment_data
          const redsysEndpoint = redsys_data?.redsys_endpoint

          if (redsysEndpoint && paymentData) {
            trackEvent({
              category: "holderChange",
              action: "paymentCreated",
              name: "holder-change-payment-created",
            })
            setRedsysData({
              redsys_endpoint: redsysEndpoint,
              payment_data: paymentData,
            })
            setRedsysURL(redsysEndpoint)
            setError(false)
          } else if (lead_id && NEW_HOLDER_CHANGE_FORM_SUBSTEPS["SIGNATURE"]) {
            setRequestId(lead_id)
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
      .catch((err) => {
        setCompleted(true)
        setError(true)
        console.log(err)
      })
      .finally(() => {
        setSending(false)
      })
  }

  const getStep = (props, sendTrackEvent) => {
    const { values } = props

    const trackProps = { ...props, sendTrackEvent }

    if (activeStep === 0) {
      return <NewHolderChangeSupplyPoint {...trackProps} />
    } else if (activeStep === 1) {
      return <NewHolderChangeMemberQuestion {...trackProps} />
    } else if (activeStep === 2) {
      return <HolderIdentifier {...trackProps} />
    } else if (activeStep === 3) {
      return (
        <IdentifyMemberPersonalData
          {...trackProps}
          holder={true}
          entity="new_member"
          addressFieldName="address"
        />
      )
    } else if (activeStep === 4) {
      return <NewHolderChangeEspecialCases {...trackProps} />
    } else if (activeStep === 5) {
      return <NewContractMemberVoluntaryDonation {...trackProps} />
    } else if (activeStep === 6) {
      return (
        <NewContractMemberPayment
          {...trackProps}
          entity="new_member"
          membershipMode={values.has_member}
        />
      )
    } else if (activeStep === 7) {
      return <NewHolderChangeSummary {...trackProps} />
    } else if (activeStep === 8) {
      return (
        <NewContractMemberSignature
          {...props}
          leadId={requestId}
          cups={values?.cups}
          service="holder_change"
          onSuccess={() => handleSignatureCompleted(values?.cups)}
        />
      )
    }
  }

  const formikRef = useRef(null)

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

  return (
    <Container
      ref={formContainer}
      data-cy="holder-change-form"
      aria-label="holder-change-form"
      maxWidth="md"
      disableGutters={true}
      sx={{
        padding: "2rem",
        backgroundColor: "secondary.white",
        borderRadius: "10px",
      }}>
      <Formik
        innerRef={formikRef}
        initialValues={initialValues}
        validationSchema={validationSchemas[activeStep]}
        validateOnChange={true}
        validateOnBlur={false}>
        {(formikProps) => {
          return (
            <>
              {sending ? (
                <Loading description={t("NEW_MEMBER_SUBMIT_LOADING")} />
              ) : (
                <>
                  <Box sx={{ marginBottom: "65px" }}>
                    <SomStepper
                      activeStep={activeStep}
                      steps={NEW_HOLDER_CHANGE_FORM_SUBSTEPS}
                    />
                  </Box>
                  {completed ? (
                    <Box sx={{ mt: 2 }}>
                      <Result
                        mode={!error ? "success" : "failure"}
                        title={
                          !error
                            ? t("HOLDER_CHANGE_SUCCESS_TITLE")
                            : t("HOLDER_CHANGE_ERROR_TITLE")
                        }>
                        <Typography
                          sx={{ color: "secondary.dark" }}
                          dangerouslySetInnerHTML={{
                            __html: !error
                              ? t("HOLDER_CHANGE_SUCCESS_DESC")
                              : t("HOLDER_CHANGE_ERROR_DESC"),
                          }}
                        />
                      </Result>
                    </Box>
                  ) : (
                    <>
                      {getStep(formikProps, sendTrackEvent)}
                      <Grid
                        container
                        direction="row-reverse"
                        rowSpacing={2}
                        sx={{
                          marginTop: "2rem",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}>
                        {activeStep !== 0 && (
                          <Grid item sm={2} xs={12}>
                            <PrevButton
                              disabled={sending}
                              onClick={() => prevStep(formikProps)}>
                              {t("PREV")}
                            </PrevButton>
                          </Grid>
                        )}
                        <Grid item size={{ sm: 2, xs: 12 }} order={-1}>
                          {activeStep ===
                          NEW_HOLDER_CHANGE_FORM_SUBSTEPS["SUMMARY"] ? (
                            <SubmitButton
                              disabled={loading || !formikProps.isValid}
                              onClick={() =>
                                handleCreateContract(formikProps.values)
                              }>
                              {t("NEXT")}
                            </SubmitButton>
                          ) : activeStep ===
                            NEW_HOLDER_CHANGE_FORM_SUBSTEPS["SIGNATURE"] ? (
                            <SubmitButton
                              disabled={loading || !signatureCompleted}
                              onClick={() =>
                                handleSignatureSuccess(formikProps.values.cups)
                              }>
                              {t("FINISH")}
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
                    </>
                  )}
                </>
              )}
            </>
          )
        }}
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

export default NewHolderChangeForm
