import { sdk } from "@lib/config"

export type LegalPage = {
  id: string
  slug: string
  title: string
  content: string
  locale?: string
  version?: string
  updated_at?: string
}

export async function getLegalPage(slug: string, locale = "es") {
  try {
    const response = await sdk.client.fetch<{ legal_page?: LegalPage }>(
      `/store/legal-pages/${encodeURIComponent(slug)}`,
      {
        method: "GET",
        query: { locale },
        next: { revalidate: 60, tags: [`legal-pages-${slug}`] },
      }
    )

    return response.legal_page ?? null
  } catch {
    return null
  }
}
