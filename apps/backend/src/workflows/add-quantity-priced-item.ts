import { QueryContext } from "@medusajs/framework/utils"
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  acquireLockStep,
  addToCartWorkflow,
  releaseLockStep,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"
import { resolveQuantityUnitPriceStep } from "./steps/resolve-quantity-unit-price"
import { validateQuantityPricingContextStep } from "./steps/validate-quantity-pricing-input"

type AddQuantityPricedItemInput = {
  cart_id: string
  item: {
    variant_id: string
    quantity: number
    metadata?: Record<string, unknown> | null
  }
}

export const addQuantityPricedItemWorkflow = createWorkflow(
  "add-quantity-priced-item",
  ({ cart_id, item }: AddQuantityPricedItemInput) => {
    const { data: carts } = useQueryGraphStep({
      entity: "cart",
      filters: { id: cart_id },
      fields: ["id", "currency_code", "region_id", "customer.groups.id"],
      options: { throwIfKeyNotFound: true },
    })

    const { data: variants } = useQueryGraphStep({
      entity: "variant",
      filters: { id: item.variant_id },
      fields: ["id", "product_id", "calculated_price.*"],
      context: {
        calculated_price: QueryContext({
          currency_code: carts[0].currency_code,
          region_id: carts[0].region_id,
        }),
      },
      options: { throwIfKeyNotFound: true },
    }).config({ name: "retrieve-priced-variant" })

    const pricingData = transform({ carts, variants }, ({ carts, variants }) => {
      const productId = variants[0].product_id
      const currencyCode = carts[0].currency_code
      const calculatedAmount = (
        variants[0] as unknown as {
          calculated_price?: { calculated_amount?: number | string | null }
        }
      ).calculated_price?.calculated_amount

      return {
        product_id: productId,
        currency_code: currencyCode,
        base_unit_price:
          calculatedAmount == null ? undefined : Number(calculatedAmount),
      }
    })
    const pricingContext = validateQuantityPricingContextStep({
      product_id: pricingData.product_id,
      currency_code: pricingData.currency_code,
    })
    const customerGroupId = transform(
      { carts },
      ({ carts }) => carts[0].customer?.groups?.[0]?.id
    )

    const unitPrice = resolveQuantityUnitPriceStep({
      product_id: pricingContext.product_id,
      variant_id: variants[0].id,
      quantity: item.quantity,
      currency_code: pricingContext.currency_code,
      region_id: carts[0].region_id,
      customer_group_id: customerGroupId,
      base_unit_price: pricingData.base_unit_price,
    })

    const items = transform({ item, unitPrice }, ({ item, unitPrice }) => [
      {
        ...item,
        ...(unitPrice != null ? { unit_price: unitPrice } : {}),
      },
    ])

    acquireLockStep({ key: cart_id, timeout: 2, ttl: 10 })
    addToCartWorkflow.runAsStep({ input: { cart_id, items } })

    const { data: updatedCarts } = useQueryGraphStep({
      entity: "cart",
      filters: { id: cart_id },
      fields: ["id", "items.*", "region_id", "currency_code"],
      options: { throwIfKeyNotFound: true },
    }).config({ name: "retrieve-updated-quantity-priced-cart" })

    releaseLockStep({ key: cart_id })

    return new WorkflowResponse({ cart: updatedCarts[0] })
  }
)
