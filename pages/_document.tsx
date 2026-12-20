import Document, { Html, Head, Main, NextScript } from "next/document"
import { themeScript } from "../src/theme"

class MyDocument extends Document {
  render() {
    return (
      <Html lang="en" suppressHydrationWarning>
        <Head>
          <link rel="icon" href="/images/icon.png" />
        </Head>
        <body>
          {/* Applies the remembered theme before the first paint. */}
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}

export default MyDocument
