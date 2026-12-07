import { configureStoreSearch, defineMiddlewares } from '@medusajs/framework/http'
import { validateAndTransformBody } from '@medusajs/framework/http'
import {
  StoreAddCartLineItem,
  StoreUpdateCartLineItem,
} from '@medusajs/medusa/api/store/carts/validators'

// The product index declares filterable `status` and `sales_channel_ids`, so
// the route narrows it to published products in the key's sales channels.
export default defineMiddlewares({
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
