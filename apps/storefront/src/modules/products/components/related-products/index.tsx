import { sdk } from "@lib/config"
import { getAuthHeaders } from "@lib/data/cookies"
import { getRegion } from "@lib/data/regions"
import { HttpTypes } from "@medusajs/types"
import Product from "../product-preview"

type ProductRelationList = {
  id: string
  type: "cross_sell" | "upsell"
  title?: string | null
  description?: string | null
  products: HttpTypes.StoreProduct[]
}

type ProductRelationsResponse = {
  product_relation_lists: ProductRelationList[]
}

type RelatedProductsProps = {
  product: HttpTypes.StoreProduct
  countryCode: string
}

export default async function RelatedProducts({
  product,
  countryCode,
}: RelatedProductsProps) {
  const region = await getRegion(countryCode)

  if (!region || !product.id) {
    return null
  }

  let relationLists: ProductRelationList[]

  try {
    const result = await sdk.client.fetch<ProductRelationsResponse>(
      `/store/products/${product.id}/relations`,
      {
        method: "GET",
        query: {
          type: "both",
          limit: 8,
          region_id: region.id,
          fields:
            "+thumbnail,+handle,+title,+id,*variants.calculated_price,*variants.images,*variants.options",
        },
        headers: await getAuthHeaders(),
        cache: "no-store",
      }
    )
    relationLists = result.product_relation_lists ?? []
  } catch {
    return null
  }

  const orderedLists = ["cross_sell", "upsell"].flatMap((type) =>
    relationLists.filter((list) => list.type === type)
  )

  return (
    <div className="product-page-constraint space-y-14">
      {orderedLists.map((list) => {
        const products = list.products.filter(
          (relatedProduct) => relatedProduct.id !== product.id
        )

        if (!products.length) {
          return null
        }

        return (
          <section key={list.id} aria-labelledby={`relations-${list.id}`}>
            <div className="mb-8 text-center">
              <h2 id={`relations-${list.id}`} className="text-2xl-regular text-ui-fg-base">
                {list.title ||
                  (list.type === "upsell" ? "Mejora tu elección" : "Completa tu compra")}
              </h2>
              {list.description ? (
                <p className="mx-auto mt-2 max-w-lg text-base-regular text-gray-600">
                  {list.description}
                </p>
              ) : null}
            </div>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-8 small:grid-cols-3 medium:grid-cols-4">
              {products.map((relatedProduct) => (
                <li key={relatedProduct.id}>
                  <Product region={region} product={relatedProduct} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
