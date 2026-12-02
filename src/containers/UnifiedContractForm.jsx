import React from "react"

import { PRICING_MODE } from "../data/contractConstants"
import NewContractMemberForm from "./NewContractMember/NewContractMember"

const UnifiedContractForm = (props) => {
  const root = document.getElementById("root")
  const tariff =
    root.getAttribute("data-contract-tariff") || PRICING_MODE.INDEXED

  return <NewContractMemberForm {...props} tariff={tariff} />
}

export default UnifiedContractForm
