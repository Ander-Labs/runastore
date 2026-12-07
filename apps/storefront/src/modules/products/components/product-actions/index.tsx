"use client"

import { addToCart } from "@lib/data/cart"
import { addVariantToWishlist } from "@lib/data/wishlist"
import { getQuantityPricing } from "@lib/data/quantity-pricing"
import type { QuantityPricingResult } from "@lib/data/quantity-pricing"
import { useIntersection } from "@lib/hooks/use-in-view"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { isVariantInStock } from "@lib/util/inventory"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import Divider from "@modules/common/components/divider"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import { isEqual } from "lodash"
import { useParams, usePathname } from "next/navigation"
import { FormEvent, useEffect, useMemo, useRef, useState } from "react"
import ProductPrice from "../product-price"
import MobileActions from "./mobile-actions"
import { useRouter } from "next/navigation"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt) => {
    if (varopt.option_id) acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

const getDefaultVariant = (product: HttpTypes.StoreProduct) =>
  product.variants?.find(isVariantInStock) ?? product.variants?.[0]

export default function ProductActions({
  product,
  region,
  disabled,
}: ProductActionsProps) {
  const router = useRouter()
  const pathname = usePathname()
  // Preselected on the server so the form posts a valid variant without JavaScript.
  // The page is statically rendered, so `?v_id=` is applied after hydration.
  const [options, setOptions] = useState<Record<string, string | undefined>>(
    () => optionsAsKeymap(getDefaultVariant(product)?.options ?? null) ?? {}
  )
  const [isUrlVariantApplied, setIsUrlVariantApplied] = useState(false)
  const [isAdding, setIsAdding] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [quantityPricing, setQuantityPricing] =
    useState<QuantityPricingResult | null>(null)
  const [wishlistMessage, setWishlistMessage] = useState("")
  const [isSavingWishlist, setIsSavingWishlist] = useState(false)
  const countryCode = useParams().countryCode as string

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    if (!selectedVariant?.id || !region?.id) {
      setQuantityPricing(null)
      return
    }

    let cancelled = false
    const { variantPrice } = getProductPrice({
      product,
      variantId: selectedVariant.id,
    })

    getQuantityPricing({
      product_id: product.id,
      variant_id: selectedVariant.id,
      currency_code: region.currency_code,
      region_id: region.id,
      quantity,
      base_unit_price: variantPrice?.calculated_price_number,
    })
      .then((result) => {
        if (!cancelled) setQuantityPricing(result)
      })
      .catch(() => {
        if (!cancelled) setQuantityPricing(null)
      })

    return () => {
      cancelled = true
    }
  }, [product, region, selectedVariant?.id, quantity])

  // update the options when a variant is selected
  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  //check if the selected options produce a valid variant
  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    const variantId = new URLSearchParams(window.location.search).get("v_id")
    const variant = product.variants?.find((v) => v.id === variantId)
    if (variant) {
      setOptions(optionsAsKeymap(variant.options) ?? {})
    }
    setIsUrlVariantApplied(true)
  }, [product.variants])

  useEffect(() => {
    if (!isUrlVariantApplied) {
      return
    }

    const params = new URLSearchParams(window.location.search)
    const value = isValidVariant ? selectedVariant?.id : null

    if (params.get("v_id") === value) {
      return
    }

    if (value) {
      params.set("v_id", value)
    } else {
      params.delete("v_id")
    }

    router.replace(pathname + "?" + params.toString())
  }, [selectedVariant, isValidVariant, isUrlVariantApplied])

  const inStock = useMemo(
    () => isVariantInStock(selectedVariant),
    [selectedVariant]
  )

  const actionsRef = useRef<HTMLDivElement>(null)

  const inView = useIntersection(actionsRef, "0px")

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return null

    setIsAdding(true)

    await addToCart({
      variantId: selectedVariant.id,
      quantity,
      countryCode,
    })
    notifyCartUpdated()

    setIsAdding(false)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    handleAddToCart()
  }

  const handleAddToWishlist = async () => {
    if (!selectedVariant?.id) return

    setIsSavingWishlist(true)
    const result = await addVariantToWishlist(selectedVariant.id)
    setWishlistMessage(result.message)
    setIsSavingWishlist(false)
  }

  return (
    <>
      <div className="flex flex-col gap-y-2" ref={actionsRef}>
        <form
          method="post"
          action={`/${countryCode}/cart/add`}
          onSubmit={handleSubmit}
          className="flex flex-col gap-y-2"
          {...{
            toolname: "add_to_cart",
            tooldescription:
              "Add the selected product variant to the shopping cart",
          }}
        >
          <input type="hidden" name="product_id" value={product.id} />
          <input
            type="hidden"
            name="variant_id"
            value={isValidVariant ? selectedVariant?.id ?? "" : ""}
          />
          <label className="flex items-center gap-3 text-sm" htmlFor="product-quantity">
            Cantidad
            <input
              id="product-quantity"
              name="quantity"
              type="number"
              min={1}
              max={999}
              step={1}
              value={quantity}
              onChange={(event) =>
                setQuantity(Math.max(1, Math.min(999, Number(event.target.value) || 1)))
              }
              className="w-20 rounded border border-ui-border-base px-2 py-1"
            />
          </label>
          <div>
            {(product.variants?.length ?? 0) > 1 && (
              <div className="flex flex-col gap-y-4">
                {(product.options || []).map((option) => {
                  return (
                    <div key={option.id}>
                      <OptionSelect
                        option={option}
                        current={options[option.id]}
                        updateOption={setOptionValue}
                        title={option.title ?? ""}
                        name={`options[${option.id}]`}
                        data-testid="product-options"
                        disabled={!!disabled || isAdding}
                      />
                    </div>
                  )
                })}
                <Divider />
              </div>
            )}
          </div>

          <ProductPrice product={product} variant={selectedVariant} />

          {quantityPricing?.calculated_price ? (
            <p className="text-sm font-medium text-ui-fg-interactive">
              Precio por unidad para {quantity}: {new Intl.NumberFormat("es-PE", {
                style: "currency",
                currency: region?.currency_code?.toUpperCase() ?? "PEN",
              }).format(quantityPricing.calculated_price.unit_price)}
            </p>
          ) : null}

          {quantityPricing?.quantity_prices?.length ? (
            <div className="rounded border border-ui-border-base p-3 text-sm">
              <p className="mb-2 font-medium">Precios por cantidad</p>
              <ul className="space-y-1">
                {quantityPricing.quantity_prices.map((tier) => (
                  <li key={tier.id} className="flex justify-between gap-3">
                    <span>
                      {tier.min_qty}+ unidades
                      {tier.max_qty ? ` (hasta ${tier.max_qty})` : ""}
                    </span>
                    <span>
                      {tier.pricing_type === "fixed"
                        ? new Intl.NumberFormat("es-PE", {
                            style: "currency",
                            currency: tier.currency_code.toUpperCase(),
                          }).format(tier.price)
                        : tier.pricing_type === "percentage"
                        ? `${tier.price}% de descuento`
                        : `${new Intl.NumberFormat("es-PE", {
                            style: "currency",
                            currency: tier.currency_code.toUpperCase(),
                          }).format(tier.price)} menos por unidad`}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {selectedVariant && isValidVariant && (
            <p
              className="text-small-regular text-ui-fg-subtle"
              data-testid="product-availability"
            >
              {inStock ? "In stock" : "Out of stock"}
            </p>
          )}

          <Button
            type="submit"
            disabled={
              !inStock ||
              !selectedVariant ||
              !!disabled ||
              isAdding ||
              !isValidVariant
            }
            variant="primary"
            className="w-full h-10"
            isLoading={isAdding}
            data-testid="add-product-button"
          >
            {!selectedVariant
              ? "Select variant"
              : !inStock || !isValidVariant
              ? "Out of stock"
              : "Add to cart"}
          </Button>
        </form>
        <button
          type="button"
          onClick={handleAddToWishlist}
          disabled={!selectedVariant?.id || isSavingWishlist}
          className="w-full rounded-md border border-ui-border-base px-4 py-2 text-sm text-ui-fg-base disabled:opacity-50"
        >
          {isSavingWishlist ? "Guardando…" : "Guardar en mi lista de deseos"}
        </button>
        {wishlistMessage ? (
          <p role="status" className="text-small-regular text-ui-fg-subtle">
            {wishlistMessage}
          </p>
        ) : null}
        <MobileActions
          product={product}
          variant={selectedVariant}
          options={options}
          updateOptions={setOptionValue}
          inStock={inStock}
          handleAddToCart={handleAddToCart}
          isAdding={isAdding}
          show={!inView}
          optionsDisabled={!!disabled || isAdding}
        />
      </div>
    </>
  )
}
