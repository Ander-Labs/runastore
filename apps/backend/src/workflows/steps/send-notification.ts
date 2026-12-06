import type { CreateNotificationDTO } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

export const sendNotificationStep = createStep(
  "send-notification",
  async (notifications: CreateNotificationDTO[], { container }) => {
    const notificationModuleService = container.resolve(Modules.NOTIFICATION)

    const createdNotifications = await Promise.all(
      notifications.map((notification) =>
        notificationModuleService.createNotifications(notification)
      )
    )

    return new StepResponse(createdNotifications.flat())
  }
)
