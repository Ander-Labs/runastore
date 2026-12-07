"use client"

import Back from "@modules/common/icons/back"
import FastDelivery from "@modules/common/icons/fast-delivery"
import Refresh from "@modules/common/icons/refresh"

import Accordion from "./accordion"
import { HttpTypes } from "@medusajs/types"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

const ProductTabs = ({ product }: ProductTabsProps) => {
  const tabs = [
    {
      label: "Product Information",
      component: <ProductInfoTab product={product} />,
    },
    {
      label: "Shipping & Returns",
      component: <ShippingInfoTab />,
    },
  ]

  return (
    <div className="w-full">
      <Accordion type="multiple">
        {tabs.map((tab, i) => (
          <Accordion.Item
            key={i}
            title={tab.label}
            headingSize="medium"
            value={tab.label}
          >
            {tab.component}
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  )
}

const ProductInfoTab = ({ product }: ProductTabsProps) => {
  const productAttributes = product as HttpTypes.StoreProduct & {
    product_custom_attributes?: Array<{
      id: string
      value?: string | null
      value_numeric?: number | null
      value_file?: string | null
      category_custom_attribute?: {
        key?: string
        label?: string
        type?: string
        unit?: string | null
      } | null
    }>
  }
  const customAttributes = productAttributes.product_custom_attributes ?? []

  return (
    <div className="text-small-regular py-8">
      {customAttributes.length ? (
        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
          {customAttributes.map((attribute) => {
            const metadata = attribute.category_custom_attribute
            const label = metadata?.label ?? metadata?.key ?? "Característica"
            const value =
              metadata?.type === "number" && attribute.value_numeric != null
                ? `${attribute.value_numeric}${metadata.unit ? ` ${metadata.unit}` : ""}`
                : attribute.value ?? attribute.value_file ?? "-"

            return (
              <div key={attribute.id}>
                <dt className="font-semibold">{label}</dt>
                <dd className="mt-1">{value}</dd>
              </div>
            )
          })}
        </dl>
      ) : (
        <p>Este producto aún no tiene características adicionales.</p>
      )}
    </div>
  )
}

const ShippingInfoTab = () => {
  return (
    <div className="text-small-regular py-8">
      <div className="grid grid-cols-1 gap-y-8">
        <div className="flex items-start gap-x-2">
          <FastDelivery />
          <div>
            <span className="font-semibold">Fast delivery</span>
            <p className="max-w-sm">
              Your package will arrive in 3-5 business days at your pick up
              location or in the comfort of your home.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-2">
          <Refresh />
          <div>
            <span className="font-semibold">Simple exchanges</span>
            <p className="max-w-sm">
              Is the fit not quite right? No worries - we&apos;ll exchange your
              product for a new one.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-x-2">
          <Back />
          <div>
            <span className="font-semibold">Easy returns</span>
            <p className="max-w-sm">
              Just return your product and we&apos;ll refund your money. No
              questions asked – we&apos;ll do our best to make sure your return
              is hassle-free.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductTabs
