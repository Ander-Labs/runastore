import { getCustomerWishlist } from "@lib/data/wishlist"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import RemoveWishlistItem from "@modules/account/components/wishlist/remove-wishlist-item"

export const metadata = {
  title: "Mis favoritos",
  description: "Productos guardados en tu lista de deseos.",
}

export default async function WishlistPage() {
  const { wishlist, items } = await getCustomerWishlist()

  return (
    <section className="w-full" aria-labelledby="wishlist-heading">
      <h1 id="wishlist-heading" className="text-2xl font-semibold">Mis favoritos</h1>
      {!wishlist || !items.length ? (
        <p className="mt-6 text-sm text-gray-600">
          Todavía no guardaste productos en tu lista de deseos.
        </p>
      ) : (
        <ul className="mt-6 divide-y">
          {items.map((item) => {
            const product = item.product_variant?.product
            return (
              <li key={item.id} className="flex items-center justify-between gap-4 py-5">
                <div>
                  {product?.handle ? (
                    <LocalizedClientLink
                      href={`/products/${product.handle}`}
                      className="font-medium underline"
                    >
                      {product.title ?? "Ver producto"}
                    </LocalizedClientLink>
                  ) : (
                    <p className="font-medium">{product?.title ?? "Producto guardado"}</p>
                  )}
                  {item.product_variant?.title ? (
                    <p className="mt-1 text-sm text-gray-600">{item.product_variant.title}</p>
                  ) : null}
                </div>
                <RemoveWishlistItem wishlistId={wishlist.id} itemId={item.id} />
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
