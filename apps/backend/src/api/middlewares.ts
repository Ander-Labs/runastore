import {
  configureStoreSearch,
  defineMiddlewares,
  errorHandler,
  validateAndTransformBody,
} from '@medusajs/framework/http'
import {
  StoreAddCartLineItem,
  StoreUpdateCartLineItem,
} from '@medusajs/medusa/api/store/carts/validators'
import * as Sentry from '@sentry/node'

const originalErrorHandler = errorHandler()

// The product index declares filterable `status` and `sales_channel_ids`, so
// the route narrows it to published products in the key's sales channels.
export default defineMiddlewares({
  errorHandler: (error, req, res, next) => {
    if (process.env.SENTRY_DSN) {
      Sentry.captureException(error)
    }

    originalErrorHandler(error, req, res, next)
  },
  routes: [
    {
      method: ['POST'],
      matcher: '/store/carts/:id/line-items-quantity-pricing',
      middlewares: [validateAndTransformBody(StoreAddCartLineItem)],
    },
    {
      method: ['PUT'],
      matcher: '/store/carts/:id/line-items-quantity-pricing/:item_id',
      middlewares: [validateAndTransformBody(StoreUpdateCartLineItem)],
    },
    {
      method: ['POST'],
      matcher: '/store/search',
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
  ],
})
