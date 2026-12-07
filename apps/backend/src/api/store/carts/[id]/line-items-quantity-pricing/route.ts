import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { StoreAddCartLineItemType } from "@medusajs/medusa/api/store/carts/validators"
import { addQuantityPricedItemWorkflow } from "../../../../../workflows/add-quantity-priced-item"

export async function POST(
  req: MedusaRequest<StoreAddCartLineItemType>,
  res: MedusaResponse
) {
  await addQuantityPricedItemWorkflow(req.scope).run({
    input: {
      cart_id: req.params.id,
      item: req.validatedBody,
    },
  })

  res.status(200).json({ success: true })
}
