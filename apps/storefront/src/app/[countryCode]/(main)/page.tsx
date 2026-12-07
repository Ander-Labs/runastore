import { Metadata } from "next"

import FeaturedProducts from "@modules/home/components/featured-products"
import Hero from "@modules/home/components/hero"
import { listCollections } from "@lib/data/collections"
import { listCategories } from "@lib/data/categories"
import { getRegion, listRegions } from "@lib/data/regions"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, listCountryCodes, STORE_NAME } from "@lib/util/site"
import { buildRegionsReturnPolicies } from "@lib/util/store-policies"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])

  return {
    description: "Repostería, chocolatería y postres artesanales por encargo.",
    alternates: {
      canonical: `${origin}/${countryCode}`,
      languages: {
        ...Object.fromEntries(
          listCountryCodes(regions).map((code) => [
            `en-${code.toUpperCase()}`,
            `${origin}/${code}`,
          ])
        ),
        "x-default": origin,
      },
    },
  }
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  const [{ collections }, productCategories] = await Promise.all([
    listCollections({ fields: "id, handle, title" }),
    listCategories({ fields: "id,name,handle,parent_category_id" }),
  ])

  if (!collections || !region) {
    return null
  }

  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])
  const homeUrl = `${origin}/${countryCode}`
  const returnPolicies = buildRegionsReturnPolicies(regions)
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: STORE_NAME,
      url: origin,
      ...(returnPolicies.length
        ? { hasMerchantReturnPolicy: returnPolicies }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      url: homeUrl,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${homeUrl}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ]

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      <div className="runa-home">
      <Hero />
      <section className="border-b border-[#e8d6c8] bg-[#f5e6d8]">
        <div className="content-container grid grid-cols-2 gap-5 py-6 text-sm text-[#4a1c2a] small:grid-cols-4">
          <div><strong className="block">Pedidos personalizados</strong><span className="text-[#795e53]">Elige formato y dedicatoria</span></div>
          <div><strong className="block">Fecha solicitada</strong><span className="text-[#795e53]">Planifica tu ocasión</span></div>
          <div><strong className="block">Sabores peruanos</strong><span className="text-[#795e53]">Cacao, lúcuma y maracuyá</span></div>
          <div><strong className="block">Hecho por encargo</strong><span className="text-[#795e53]">Detalles para compartir</span></div>
        </div>
      </section>
      <section className="content-container runa-home-categories py-10 small:py-14" aria-labelledby="home-categories-title">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="home-categories-title" className="text-3xl">Explora nuestro mundo dulce</h2>
          <LocalizedClientLink href="/store" className="text-sm font-semibold text-[#4a1c2a] hover:underline">Ver tienda <span aria-hidden="true">→</span></LocalizedClientLink>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {productCategories.filter((category) => !category.parent_category_id).slice(0, 5).map((category, index) => {
            const name = category.name.toLocaleLowerCase("es")
            const image = name.includes("tort")
              ? "/food/especial.webp"
              : name.includes("post")
                ? "/food/tiramisu.webp"
                : name.includes("chocol")
                  ? "/food/chocolate.webp"
                  : name.includes("gallet") || name.includes("dulce")
                    ? "/food/alfajores.webp"
                    : index === 4
                      ? "/food/regalo.webp"
                      : "/food/hero.webp"

            return (
              <li key={category.id}>
                <LocalizedClientLink href={`/categories/${category.handle}`} className="runa-category-card group block overflow-hidden rounded-2xl border border-[#e8d6c8] bg-[#fff9f0] text-center transition hover:-translate-y-0.5 hover:border-[#9b7769]">
                  <Image src={image} alt="" width={508} height={341} sizes="(max-width: 640px) 45vw, 20vw" className="aspect-[1.4] w-full object-cover" />
                  <span className="grid min-h-16 place-items-center gap-1 px-2 py-2 font-semibold text-[#2d1813]">{category.name}<span aria-hidden="true" className="text-[#8b3e2f]">→</span></span>
                </LocalizedClientLink>
              </li>
            )
          })}
        </ul>
      </section>
      <div className="content-container py-12 small:py-16">
        <ul className="flex flex-col gap-x-6">
          <FeaturedProducts collections={collections} region={region} />
        </ul>
      </div>
      <section className="content-container pb-14">
        <div className="runa-editorial runa-special relative isolate flex min-h-[290px] items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#31121d] via-[#4a1c2a] to-[#8b3e2f] px-7 py-10 text-[#fff9f0] small:px-16">
          <div className="runa-editorial-image runa-special-image" aria-hidden="true" />
          <div className="max-w-lg">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#f0c48f]">Especial del mes</p>
            <h2 className="mt-3 text-4xl text-[#fff9f0] small:text-5xl">Sabores hechos para celebrar</h2>
            <p className="mt-3 text-[#f5e6d8]">Descubre nuestra selección de tortas, postres y chocolates elaborados por encargo.</p>
            <LocalizedClientLink href="/store" className="mt-6 inline-flex rounded-full bg-[#f0c48f] px-5 py-3 font-semibold text-[#2d1813] hover:bg-[#f5d6b0]">Ver catálogo <span aria-hidden="true" className="ml-2">→</span></LocalizedClientLink>
          </div>
        </div>
      </section>
      <section className="content-container pb-16">
        <div className="runa-editorial runa-story relative isolate flex min-h-[270px] items-center overflow-hidden rounded-2xl bg-gradient-to-br from-[#f5e6d8] via-[#fff9f0] to-[#d4a373]/50 px-7 py-10 small:px-16">
          <div className="runa-editorial-image runa-story-image" aria-hidden="true" />
          <div className="max-w-lg">
            <h2 className="text-4xl small:text-5xl">El sabor de nuestra tierra en cada creación</h2>
            <p className="mt-3 max-w-md text-[#573b31]">Tradición repostera e ingredientes como el cacao, la lúcuma y el maracuyá.</p>
            <LocalizedClientLink href="/content" className="mt-6 inline-flex rounded-lg bg-[#4a1c2a] px-5 py-3 font-semibold text-[#fff9f0] hover:bg-[#63303d]">Conoce nuestra historia <span aria-hidden="true" className="ml-2">→</span></LocalizedClientLink>
          </div>
        </div>
      </section>
      </div>
    </>
  )
}
