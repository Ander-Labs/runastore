import {
  resolveQuantityUnitPrice,
  type ResolveQuantityUnitPriceInput,
} from "@webbycrown/medusa-quantity-pricing-rules"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

export const resolveQuantityUnitPriceStep = createStep(
  "resolve-quantity-unit-price",
  async (input: ResolveQuantityUnitPriceInput, { container }) => {
    const unitPrice = await resolveQuantityUnitPrice(container, input)
    return new StepResponse(unitPrice)
  }
)
