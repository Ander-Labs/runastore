"use server"

import { sdk } from "@lib/config"

export type QuantityPriceRule = {
  id: string
  min_qty: number
  max_qty: number | null
  pricing_type: "fixed" | "percentage" | "fixed_discount"
  price: number
  currency_code: string
}

export type QuantityPricingResult = {
  quantity_prices: QuantityPriceRule[]
  calculated_price?: {
    unit_price: number
    quantity: number
    currency_code: string
    line_total: number
    pricing_type?: QuantityPriceRule["pricing_type"]
  } | null
}

export async function getQuantityPricing(input: {
  product_id: string
  variant_id: string
  currency_code: string
  region_id: string
  quantity: number
  base_unit_price?: number
}): Promise<QuantityPricingResult> {
  return sdk.client.fetch<QuantityPricingResult>("/store/quantity-pricing", {
    method: "GET",
    query: input,
    cache: "no-store",
  })
}
