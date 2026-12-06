import { useQueryGraphStep } from "@medusajs/medusa/core-flows"
import type { CreateNotificationDTO } from "@medusajs/framework/types"
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { sendNotificationStep } from "./steps/send-notification"

type WorkflowInput = {
  id: string
}

export const sendOrderConfirmationWorkflow = createWorkflow(
  "send-order-confirmation",
  ({ id }: WorkflowInput) => {
    const { data: orders } = useQueryGraphStep({
      entity: "order",
      fields: [
        "id",
        "display_id",
        "email",
        "currency_code",
        "total",
        "items.*",
        "shipping_address.*",
        "customer.*",
        "item_subtotal",
        "discount_total",
        "shipping_total",
        "tax_total",
      ],
      filters: { id },
      options: { throwIfKeyNotFound: true },
    })

    const notifications = transform({ orders }, ({ orders }) => {
      const order = orders[0]
      const batch: CreateNotificationDTO[] = [
        {
          to: "",
          channel: "feed",
          template: "admin-ui",
          data: {
            title: `Nuevo pedido #${order.display_id}`,
            description: "Se registró una nueva compra.",
          },
        },
      ]

      if (order.email) {
        batch.push({
          to: order.email,
          channel: "email",
          template: "order-placed",
          data: {
            order,
            customer: order.customer,
          },
        })
      }

      return batch
    })

    const notification = sendNotificationStep(notifications)

    return new WorkflowResponse({ notification })
  }
)
