import { Metadata } from "next"

import { getLegalPage } from "@lib/data/legal-pages"
import { STORE_NAME } from "@lib/util/site"
import { PoliciesUnavailable, PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${STORE_NAME} collects and uses personal data.`,
}

export default async function PrivacyPage() {
  const page = await getLegalPage("privacy-policy", "es")

  return (
    <PolicyPage title={page?.title ?? "Política de privacidad"}>
      {page ? (
        <div className="whitespace-pre-wrap">{page.content}</div>
      ) : (
        <PoliciesUnavailable />
      )}
    </PolicyPage>
  )
}
