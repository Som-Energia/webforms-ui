import { Suspense } from "react"

import { ScopedCssBaseline } from "@mui/material"
import { ThemeProvider } from "@mui/material/styles"

import Loading from "../components/Loading"

const ThemeWrapper = ({ children, theme: customTheme }) => {
  return (
    <ThemeProvider theme={customTheme}>
      <ScopedCssBaseline>
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </ScopedCssBaseline>
    </ThemeProvider>
  )
}

export default ThemeWrapper
