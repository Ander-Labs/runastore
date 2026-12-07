import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

export default async function Footer() {
  const [{ collections }, categories] = await Promise.all([
    listCollections({ fields: "id,handle,title" }),
    listCategories({
      fields: "id,name,handle,parent_category_id",
    }),
  ])

  const parentCategories = categories?.filter((category) => !category.parent_category_id) ?? []

  return (
    <footer className="w-full bg-[#31121d] text-[#f5e6d8]">
      <div className="content-container py-12 small:py-16">
        <div className="grid gap-10 border-b border-[#6b3b43] pb-10 small:grid-cols-2 large:grid-cols-4">
          <div>
            <LocalizedClientLink href="/" aria-label="Runa Sweet Lab, inicio">
              <Image src="/brand/logo-horizontal-claro.svg" alt="Runa Sweet Lab" width={188} height={57} className="h-14 w-auto" />
            </LocalizedClientLink>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#e8d6c8]">
              Repostería, chocolatería y postres artesanales hechos por encargo.
            </p>
          </div>

          <div>
            <h2 className="mb-4 font-sans text-sm font-semibold text-[#f0c48f]">Explora</h2>
            <ul className="space-y-3 text-sm">
              <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/store">Catálogo</LocalizedClientLink></li>
              {collections?.slice(0, 4).map((collection) => (
                <li key={collection.id}>
                  <LocalizedClientLink className="hover:text-[#f0c48f]" href={`/collections/${collection.handle}`}>
                    {collection.title}
                  </LocalizedClientLink>
                </li>
              ))}
              {parentCategories.slice(0, 3).map((category) => (
                <li key={category.id}>
                  <LocalizedClientLink className="hover:text-[#f0c48f]" href={`/categories/${category.handle}`}>
                    {category.name}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 font-sans text-sm font-semibold text-[#f0c48f]">Te ayudamos</h2>
            <ul className="space-y-3 text-sm">
              <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/contact">Contacto</LocalizedClientLink></li>
              <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/shipping">Información de envío</LocalizedClientLink></li>
              <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/returns">Política de devoluciones</LocalizedClientLink></li>
              <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/content">Nuestra historia</LocalizedClientLink></li>
            </ul>
          </div>

          <div>
            <h2 className="mb-4 font-sans text-sm font-semibold text-[#f0c48f]">Tu pedido</h2>
            <ul className="space-y-3 text-sm">
              <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/account">Mi cuenta</LocalizedClientLink></li>
              <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/account/orders">Mis pedidos</LocalizedClientLink></li>
              <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/terms">Términos y condiciones</LocalizedClientLink></li>
              <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/privacy">Privacidad</LocalizedClientLink></li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-6 text-xs text-[#d8c2b5] small:flex-row small:justify-between">
          <span>© {new Date().getFullYear()} Runa Sweet Lab · Perú</span>
          <span>Repostería artesanal peruana</span>
        </div>
      </div>
    </footer>
  )
}
