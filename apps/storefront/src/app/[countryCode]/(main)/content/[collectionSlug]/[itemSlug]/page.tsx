import { getPublishedContentItem } from "@lib/data/content"
import { notFound } from "next/navigation"

export const revalidate = 60

type Props = {
  params: Promise<{ collectionSlug: string; itemSlug: string }>
}

export default async function ContentItemPage({ params }: Props) {
  const { collectionSlug, itemSlug } = await params
  const item = await getPublishedContentItem(collectionSlug, itemSlug)

  if (!item) notFound()

  return (
    <article className="content-container max-w-3xl py-12">
      <h1 className="text-2xl-semi">{item.title}</h1>
      <div className="mt-6 whitespace-pre-wrap text-base-regular text-ui-fg-base">
        {item.body}
      </div>
    </article>
  )
}
