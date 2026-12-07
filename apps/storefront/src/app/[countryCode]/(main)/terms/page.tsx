import { Metadata } from "next"

import { getLegalPage } from "@lib/data/legal-pages"
import { STORE_NAME } from "@lib/util/site"
import { PoliciesUnavailable, PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Terms of service",
  description: `Terms that apply to purchases from ${STORE_NAME}.`,
}

export default async function TermsPage() {
  const page = await getLegalPage("terms", "es")

  return (
    <PolicyPage title={page?.title ?? "Términos y condiciones"}>
      {page ? (
        <div className="whitespace-pre-wrap">{page.content}</div>
      ) : (
        <PoliciesUnavailable />
      )}
    </PolicyPage>
  )
}
