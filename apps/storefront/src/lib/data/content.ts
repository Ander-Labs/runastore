import { sdk } from "@lib/config"

export type ContentCollection = {
  id: string
  label: string
  slug: string
  format?: string
}

export type ContentItem = {
  id: string
  title: string
  slug: string
  body: string
  status: string
  published_at?: string | null
  created_at?: string
  content_collection?: ContentCollection
}

export async function listContentCollections() {
  try {
    const response = await sdk.client.fetch<{
      content?: ContentCollection[]
    }>("/content", {
      method: "GET",
      query: { limit: 100, offset: 0 },
      next: { revalidate: 60, tags: ["store-content"] },
    })

    return response.content ?? []
  } catch {
    return []
  }
}

export async function listPublishedContent(collectionSlug: string) {
  try {
    const response = await sdk.client.fetch<{ items?: ContentItem[] }>(
      `/content/${encodeURIComponent(collectionSlug)}/items`,
      {
        method: "GET",
        query: { limit: 100, offset: 0, order: "-published_at" },
        next: { revalidate: 60, tags: ["store-content", `content-${collectionSlug}`] },
      }
    )

    return (response.items ?? []).filter((item) => item.status === "published")
  } catch {
    return []
  }
}

export async function getPublishedContentItem(
  collectionSlug: string,
  itemSlug: string
) {
  try {
    const response = await sdk.client.fetch<{ item?: ContentItem }>(
      `/content/${encodeURIComponent(collectionSlug)}/items/${encodeURIComponent(itemSlug)}`,
      {
        method: "GET",
        next: {
          revalidate: 60,
          tags: ["store-content", `content-${collectionSlug}`],
        },
      }
    )

    return response.item?.status === "published" ? response.item : null
  } catch {
    return null
  }
}
