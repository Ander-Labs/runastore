import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import type { StoreUpdateCartLineItemType } from "@medusajs/medusa/api/store/carts/validators"
import { updateQuantityPricedItemWorkflow } from "../../../../../../workflows/update-quantity-priced-item"

export async function PUT(
  req: MedusaRequest<StoreUpdateCartLineItemType>,
  res: MedusaResponse
) {
  await updateQuantityPricedItemWorkflow(req.scope).run({
    input: {
      cart_id: req.params.id,
      item_id: req.params.item_id,
      quantity: req.validatedBody.quantity,
    },
  })

  res.status(200).json({ success: true })
}
