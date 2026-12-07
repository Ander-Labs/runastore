import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: "Runa Sweet Lab | Repostería artesanal peruana",
  description:
    "Tortas, postres y chocolatería artesanal con sabores peruanos.",
  icons: {
    icon: "/brand/favicon.svg",
  },
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="es-PE" data-mode="light">
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body>
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
