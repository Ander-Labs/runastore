import { QueryContext } from "@medusajs/framework/utils"
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  updateLineItemInCartWorkflow,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"
import { resolveQuantityUnitPriceStep } from "./steps/resolve-quantity-unit-price"
import {
  validateCartLineItemVariantStep,
  validateQuantityBasePriceStep,
  validateQuantityPricingContextStep,
} from "./steps/validate-quantity-pricing-input"

type UpdateQuantityPricedItemInput = {
  cart_id: string
  item_id: string
  quantity: number
}

export const updateQuantityPricedItemWorkflow = createWorkflow(
  "update-quantity-priced-item",
  ({ cart_id, item_id, quantity }: UpdateQuantityPricedItemInput) => {
    const { data: carts } = useQueryGraphStep({
      entity: "cart",
      filters: { id: cart_id },
      fields: [
        "id",
        "currency_code",
        "region_id",
        "customer.groups.id",
        "items.id",
        "items.variant_id",
      ],
      options: { throwIfKeyNotFound: true },
    })

    const lineItem = transform({ carts, item_id }, ({ carts, item_id }) => {
      const item = carts[0].items.find((cartItem) => cartItem?.id === item_id)
      return item
    })
    const variantId = validateCartLineItemVariantStep({
      variant_id: transform({ lineItem }, ({ lineItem }) => lineItem?.variant_id),
    })

    const { data: variants } = useQueryGraphStep({
      entity: "variant",
      filters: { id: variantId },
      fields: ["id", "product_id", "calculated_price.*"],
      context: {
        calculated_price: QueryContext({
          currency_code: carts[0].currency_code,
          region_id: carts[0].region_id,
        }),
      },
      options: { throwIfKeyNotFound: true },
    }).config({ name: "retrieve-updated-priced-variant" })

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
    const baseUnitPrice = validateQuantityBasePriceStep({
      base_unit_price: pricingData.base_unit_price,
    })
    const customerGroupId = transform(
      { carts },
      ({ carts }) => carts[0].customer?.groups?.[0]?.id
    )

    const unitPrice = resolveQuantityUnitPriceStep({
      product_id: pricingContext.product_id,
      variant_id: variants[0].id,
      quantity,
      currency_code: pricingContext.currency_code,
      region_id: carts[0].region_id,
      customer_group_id: customerGroupId,
      base_unit_price: baseUnitPrice,
    })

    const update = transform(
      { quantity, unitPrice, baseUnitPrice },
      ({ quantity, unitPrice, baseUnitPrice }) => ({
        quantity,
        unit_price: unitPrice ?? baseUnitPrice,
      })
    )

    updateLineItemInCartWorkflow.runAsStep({
      input: { cart_id, item_id, update },
    })

    const { data: updatedCarts } = useQueryGraphStep({
      entity: "cart",
      filters: { id: cart_id },
      fields: ["id", "items.*", "region_id", "currency_code"],
      options: { throwIfKeyNotFound: true },
    }).config({ name: "retrieve-updated-cart-quantity-priced-item" })

    return new WorkflowResponse({ cart: updatedCarts[0] })
  }
)
