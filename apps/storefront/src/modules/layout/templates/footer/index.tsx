import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { Text, clx } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import MedusaCTA from "@modules/layout/components/medusa-cta"
import Image from "next/image"

export default async function Footer() {
  const [{ collections }, productCategories] = await Promise.all([
    listCollections({ fields: "id,handle,title" }),
    listCategories({
      fields:
        "id,name,handle,parent_category_id,category_children.id,category_children.name,category_children.handle",
    }),
  ])

  return (
    <footer className="runa-footer w-full border-t border-[#6b3b43]">
      <div className="content-container flex w-full flex-col">
        <div className="flex flex-col items-start justify-between gap-y-6 py-16 xsmall:flex-row small:py-20">
          <div>
            <LocalizedClientLink href="/" aria-label="Runa Sweet Lab, inicio">
              <Image
                src="/brand/logo-horizontal-claro.svg"
                alt="Runa Sweet Lab"
                width={188}
                height={57}
                className="h-14 w-auto"
              />
            </LocalizedClientLink>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#e8d6c8]">
              Repostería, chocolatería y postres artesanales.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 md:grid-cols-4 md:gap-x-16">
            {productCategories && productCategories.length > 0 && (
              <div className="flex flex-col gap-y-3">
              <span className="font-semibold text-[#f0c48f]">Categorías</span>
                <ul className="grid grid-cols-1 gap-3 text-[#f5e6d8]">
                  {productCategories.slice(0, 6).map((category) => {
                    if (category.parent_category_id) return null

                    const children = category.category_children?.map((child) => ({
                      id: child.id,
                      name: child.name,
                      handle: child.handle,
                    }))

                    return (
                      <li className="flex flex-col gap-2" key={category.id}>
                        <LocalizedClientLink
                          className="hover:text-[#f0c48f]"
                          href={`/categories/${category.handle}`}
                        >
                          {category.name}
                        </LocalizedClientLink>
                        {children && (
                          <ul className="ml-3 grid grid-cols-1 gap-2 text-[#d8c2b5]">
                            {children.map((child) => (
                              <li key={child.id}>
                                <LocalizedClientLink
                                  className="hover:text-[#f0c48f]"
                                  href={`/categories/${child.handle}`}
                                >
                                  {child.name}
                                </LocalizedClientLink>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            {collections && collections.length > 0 && (
              <div className="flex flex-col gap-y-3">
              <span className="font-semibold text-[#f0c48f]">Colecciones</span>
                <ul className={clx("grid grid-cols-1 gap-3 text-[#f5e6d8]", {
                  "grid-cols-2": collections.length > 3,
                })}>
                  {collections.slice(0, 6).map((collection) => (
                    <li key={collection.id}>
                      <LocalizedClientLink
                        className="hover:text-[#f0c48f]"
                        href={`/collections/${collection.handle}`}
                      >
                        {collection.title}
                      </LocalizedClientLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex flex-col gap-y-3">
              <span className="font-semibold text-[#f0c48f]">Atención al cliente</span>
              <ul className="grid grid-cols-1 gap-y-3 text-[#f5e6d8]">
                <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/shipping">Envíos</LocalizedClientLink></li>
                <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/returns">Devoluciones</LocalizedClientLink></li>
                <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/terms">Términos de servicio</LocalizedClientLink></li>
                <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/privacy">Privacidad</LocalizedClientLink></li>
                <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/contact">Contacto</LocalizedClientLink></li>
                <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/search">Buscar</LocalizedClientLink></li>
                <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/content">Nuestra historia</LocalizedClientLink></li>
              </ul>
            </div>

            <div className="flex flex-col gap-y-3">
              <span className="font-semibold text-[#f0c48f]">Runa Sweet Lab</span>
              <ul className="grid grid-cols-1 gap-y-3 text-[#f5e6d8]">
                <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/">Inicio</LocalizedClientLink></li>
                <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/store">Tienda</LocalizedClientLink></li>
                <li><LocalizedClientLink className="hover:text-[#f0c48f]" href="/account">Mi cuenta</LocalizedClientLink></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mb-12 flex w-full justify-between border-t border-[#6b3b43] pt-5 text-[#d8c2b5]">
          <Text className="txt-compact-small">© {new Date().getFullYear()} Runa Sweet Lab. Todos los derechos reservados.</Text>
          <MedusaCTA />
        </div>
      </div>
    </footer>
  )
}
