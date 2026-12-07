import { listContentCollections } from "@lib/data/content"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const revalidate = 60

export default async function ContentIndexPage() {
  const collections = await listContentCollections()

  return (
    <main className="content-container py-12">
      <h1 className="text-2xl-semi">Contenido</h1>
      {collections.length ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {collections.map((collection) => (
            <li key={collection.id} className="rounded-lg border p-5">
              <LocalizedClientLink
                href={`/content/${encodeURIComponent(collection.slug)}`}
                className="font-medium hover:underline"
              >
                {collection.label}
              </LocalizedClientLink>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-ui-fg-subtle">
          No hay contenido publicado en este momento.
        </p>
      )}
    </main>
  )
}
