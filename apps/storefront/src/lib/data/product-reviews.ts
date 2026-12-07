"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "./cookies"

export type ProductReview = {
  id: string
  title?: string | null
  content?: string | null
  rating: number
  first_name?: string | null
  last_name?: string | null
  created_at?: string
  response?: { content?: string | null } | null
}

export async function getProductReviews(productId: string) {
  try {
    return await sdk.client.fetch<{
      reviews?: ProductReview[]
      product_reviews?: ProductReview[]
      count?: number
    }>("/store/product-reviews", {
      method: "GET",
      query: { product_id: productId, limit: 10, offset: 0, order: "-created_at" },
      headers: await getAuthHeaders(),
      cache: "no-store",
    })
  } catch {
    return { reviews: [] as ProductReview[], count: 0 }
  }
}

export async function getProductReviewStats(productId: string) {
  try {
    return await sdk.client.fetch<{
      average_rating?: number | string
      review_count?: number
      count?: number
      stats?: { average_rating?: number | string; review_count?: number; count?: number }
    }>("/store/product-review-stats", {
      method: "GET",
      query: { product_id: productId },
      headers: await getAuthHeaders(),
      cache: "no-store",
    })
  } catch {
    return { average_rating: 0, review_count: 0 }
  }
}

export async function submitProductReview(formData: FormData) {
  const productId = String(formData.get("product_id") ?? "")
  const firstName = String(formData.get("first_name") ?? "").trim()
  const lastName = String(formData.get("last_name") ?? "").trim()
  const title = String(formData.get("title") ?? "").trim()
  const content = String(formData.get("content") ?? "").trim()
  const rating = Number(formData.get("rating"))

  if (!productId || !firstName || !lastName || !content || rating < 1 || rating > 5) {
    return { success: false, message: "Completa los campos requeridos y elige una calificación." }
  }

  try {
    await sdk.client.fetch("/store/product-reviews", {
      method: "POST",
      headers: await getAuthHeaders(),
      body: {
        product_id: productId,
        first_name: firstName,
        last_name: lastName,
        title: title || undefined,
        content,
        rating,
      },
      cache: "no-store",
    })
    return { success: true, message: "Gracias. Tu reseña se envió correctamente." }
  } catch {
    return { success: false, message: "No se pudo enviar la reseña. Inténtalo de nuevo." }
  }
}
