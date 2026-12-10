import {
  ContainerRegistrationKeys,
  defineConfig,
  loadEnv,
  Modules,
} from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

module.exports = defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    }
  },
  modules: [
    {
      resolve: "@medusajs/medusa/file",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/file-s3",
            id: "s3",
            options: {
              file_url: process.env.S3_FILE_URL,
              access_key_id: process.env.S3_ACCESS_KEY_ID,
              secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
              region: process.env.S3_REGION,
              bucket: process.env.S3_BUCKET,
              endpoint: process.env.S3_ENDPOINT,
              acl: false,
            },
          },
        ],
      },
    },
    {
      resolve: "@medusajs/medusa/notification",
      options: {
        providers: [
          // ...
          {
            resolve: "@medusajs/medusa/notification-local",
            id: "local",
            options: {
              channels: ["feed"],
              
            },
          },
          {
            resolve: "./src/modules/resend",
            id: "resend",
            options: {
              channels: ["email"],
              api_key: process.env.RESEND_API_KEY,
              from: process.env.RESEND_FROM_EMAIL,
            },
          },
        ],
      },
    },
    {
      resolve: '@medusajs/medusa/payment',
      options: {
        providers: [
          {
            resolve: '@nicogorga/medusa-payment-mercadopago/providers',
            id: 'mercadopago',
            options: {
              accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN,
              webhookSecret: process.env.MERCADOPAGO_WEBHOOK_SECRET,
            },
            dependencies: [
              ContainerRegistrationKeys.LOGGER,
              Modules.EVENT_BUS
            ]
          }
        ],
      }
    }
  ],
  plugins: [
    {
      resolve: '@lambdacurry/medusa-product-reviews',
      options: {
        defaultReviewStatus: 'approved', // OPTIONAL, default is 'approved' ,or 'pending'
      },
    },
    {
      resolve: "@alphabite/medusa-wishlist",
      options: {},
    },
    {
      resolve: "@lambdacurry/medusa-webhooks",
      options: {},
    },
    {
      resolve: "@wanderwares/medusa-product-feeds",
      options: {},
    },
    { resolve: "@alphabite/medusa-category-images", options: {} },
    { resolve: "@empty-complete-org/medusa-product-attributes", options: {} },
    { resolve: "@topo-js/medusa-plugin-product-relations", options: {} },
    { resolve: "medusa-plugin-order-comments", options: {} },
    { resolve: "@agilo/medusa-analytics-plugin", options: {} },
    { resolve: "@webbycrown/medusa-quantity-pricing-rules", options: {} },
    { resolve: "medusa-plugin-content", options: {} },
    { resolve: "medusa-plugin-product-description", options: {} },
    { resolve: "medusa-plugin-legal-pages", options: {} },
    {
      resolve: `@nicogorga/medusa-payment-mercadopago`,
      options: {},
    },
  ],
})
