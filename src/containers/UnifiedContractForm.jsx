import React from "react"

import NewContractMemberForm from "./NewContractMember/NewContractMember"

const UnifiedContractForm = (props) => {
  const root = document.getElementById("root")
  const pricelist_type =
    props.pricelist_type ??
    props.pricelistType ??
    (root?.getAttribute("data-contract-tariff") || "indexed")

  return <NewContractMemberForm {...props} pricelist_type={pricelist_type} />
}

export default UnifiedContractForm
