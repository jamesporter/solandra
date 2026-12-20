import "@fontsource-variable/inter"
import "@fontsource/ibm-plex-mono/500.css"
import "@fontsource/josefin-sans/600.css"
import "../styles/globals.css"
import type { AppProps } from "next/app"
import { CommandMenuProvider } from "../src/components/CommandMenu"
import { ThemeProvider } from "../src/theme"

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider>
      <CommandMenuProvider>
        <Component {...pageProps} />
      </CommandMenuProvider>
    </ThemeProvider>
  )
}

export default MyApp
