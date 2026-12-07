import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"
import { MedusaError } from "@medusajs/framework/utils"

export const validateQuantityPricingContextStep = createStep(
  "validate-quantity-pricing-context",
  async (input: {
    product_id?: string | null
    currency_code?: string | null
  }) => {
    if (!input.product_id || !input.currency_code) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "The variant or cart is missing pricing information"
      )
    }

    return new StepResponse({
      product_id: input.product_id,
      currency_code: input.currency_code,
    })
  }
)

export const validateQuantityBasePriceStep = createStep(
  "validate-quantity-base-price",
  async (input: { base_unit_price?: number | null }) => {
    if (input.base_unit_price == null) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "The variant or cart is missing pricing information"
      )
    }

    return new StepResponse(input.base_unit_price)
  }
)

export const validateCartLineItemVariantStep = createStep(
  "validate-cart-line-item-variant",
  async (input: { variant_id?: string | null }) => {
    if (!input.variant_id) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "The cart line item has no product variant"
      )
    }

    return new StepResponse(input.variant_id)
  }
)
