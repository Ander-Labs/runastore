"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "./cookies"

type Wishlist = {
  id: string
  name?: string
  items?: WishlistItem[]
}

export type WishlistItem = {
  id: string
  product_variant?: {
    id?: string
    title?: string | null
    product?: { title?: string | null; handle?: string | null } | null
  } | null
}

type WishlistResponse = {
  wishlists?: Wishlist[]
  wishlist?: Wishlist
}

type WishlistItemsResponse = {
  items?: WishlistItem[]
  data?: WishlistItem[]
}

export type WishlistActionResult = {
  success: boolean
  message: string
}

export async function getCustomerWishlist() {
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) return { wishlist: null, items: [] }

  try {
    const { wishlists = [] } = await sdk.client.fetch<WishlistResponse>(
      "/store/wishlists",
      { method: "GET", headers, cache: "no-store" }
    )
    const wishlist = wishlists[0]
    if (!wishlist) return { wishlist: null, items: [] }

    const result = await sdk.client.fetch<WishlistItemsResponse>(
      `/store/wishlists/${wishlist.id}/items`,
      { method: "GET", headers, cache: "no-store" }
    )

    return { wishlist, items: result.items ?? result.data ?? [] }
  } catch {
    return { wishlist: null, items: [] }
  }
}

export async function removeWishlistItem(
  wishlistId: string,
  itemId: string
): Promise<WishlistActionResult> {
  const headers = await getAuthHeaders()
  if (!("authorization" in headers)) {
    return { success: false, message: "Inicia sesión para administrar tus favoritos." }
  }

  try {
    await sdk.client.fetch(
      `/store/wishlists/${wishlistId}/items/${itemId}`,
      { method: "DELETE", headers, cache: "no-store" }
    )
    return { success: true, message: "Producto quitado de tus favoritos." }
  } catch {
    return { success: false, message: "No se pudo quitar el producto. Inténtalo de nuevo." }
  }
}

export async function addVariantToWishlist(
  variantId: string
): Promise<WishlistActionResult> {
  const headers = await getAuthHeaders()

  if (!("authorization" in headers)) {
    return {
      success: false,
      message: "Inicia sesión para guardar productos en tu lista de deseos.",
    }
  }

  try {
    const { wishlists = [] } = await sdk.client.fetch<WishlistResponse>(
      "/store/wishlists",
      { method: "GET", headers, cache: "no-store" }
    )

    let wishlist: Wishlist | undefined = wishlists[0]

    if (!wishlist) {
      const created = await sdk.client.fetch<WishlistResponse>(
        "/store/wishlists",
        {
          method: "POST",
          headers,
          body: { name: "Mis favoritos" },
          cache: "no-store",
        }
      )
      wishlist = created.wishlist ?? created.wishlists?.[0]
    }

    if (!wishlist?.id) {
      return { success: false, message: "No se pudo crear tu lista de deseos." }
    }

    await sdk.client.fetch(`/store/wishlists/${wishlist.id}/add-item`, {
      method: "POST",
      headers,
      body: { product_variant_id: variantId },
      cache: "no-store",
    })

    return { success: true, message: "Producto guardado en tu lista de deseos." }
  } catch {
    return {
      success: false,
      message: "No se pudo guardar el producto. Inténtalo de nuevo.",
    }
  }
}
