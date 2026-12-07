import { Suspense } from "react"
import Image from "next/image"

import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { listRegions } from "@lib/data/regions"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import Search from "@modules/layout/components/search"
import SideMenu from "@modules/layout/components/side-menu"

export default async function Nav() {
  const [regions, locales, currentLocale] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
  ])

  return (
    <div className="sticky top-0 inset-x-0 z-50 group">
      <header className="relative mx-auto h-[76px] border-b border-[#6b3b43] bg-[#31121d] text-[#fff9f0] duration-200">
        <nav className="content-container flex h-full w-full items-center justify-between text-sm text-[#f5e6d8]">
          <div className="flex h-full flex-1 basis-0 items-center">
            <div className="h-full">
              <SideMenu regions={regions} locales={locales} currentLocale={currentLocale} />
            </div>
          </div>

          <div className="flex h-full items-center">
            <LocalizedClientLink
              href="/"
              className="flex items-center"
              data-testid="nav-store-link"
              aria-label="Runa Sweet Lab, inicio"
            >
              <Image src="/brand/logo-horizontal-claro.svg" alt="Runa Sweet Lab" width={188} height={57} priority className="h-12 w-auto" />
            </LocalizedClientLink>
          </div>

          <div className="flex h-full flex-1 basis-0 items-center justify-end gap-x-4 small:gap-x-6">
            <div className="hidden items-center gap-x-5 small:flex">
              <LocalizedClientLink className="transition hover:text-[#f0c48f]" href="/store">Catálogo</LocalizedClientLink>
              <LocalizedClientLink className="transition hover:text-[#f0c48f]" href="/content">Nuestra historia</LocalizedClientLink>
            </div>
            <Search />
            <div className="hidden small:flex items-center gap-x-6 h-full">
              <LocalizedClientLink
                className="transition hover:text-[#f0c48f]"
                href="/account"
                data-testid="nav-account-link"
              >
                Mi cuenta
              </LocalizedClientLink>
            </div>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="flex gap-2 transition hover:text-[#f0c48f]"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  Bolsa (0)
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
