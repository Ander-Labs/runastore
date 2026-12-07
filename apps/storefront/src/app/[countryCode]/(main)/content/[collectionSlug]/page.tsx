import { listPublishedContent } from "@lib/data/content"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { notFound } from "next/navigation"

export const revalidate = 60

type Props = {
  params: Promise<{ collectionSlug: string }>
}

export default async function ContentCollectionPage({ params }: Props) {
  const { collectionSlug } = await params
  const items = await listPublishedContent(collectionSlug)

  if (!items.length) notFound()

  return (
    <main className="content-container py-12">
      <h1 className="text-2xl-semi">
        {items[0].content_collection?.label ?? "Contenido"}
      </h1>
      <ul className="mt-8 grid gap-6">
        {items.map((item) => (
          <li key={item.id} className="border-b pb-6">
            <LocalizedClientLink
              href={`/content/${encodeURIComponent(collectionSlug)}/${encodeURIComponent(item.slug)}`}
              className="text-lg font-medium hover:underline"
            >
              {item.title}
            </LocalizedClientLink>
            <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-ui-fg-subtle">
              {item.body}
            </p>
          </li>
        ))}
      </ul>
    </main>
  )
}
