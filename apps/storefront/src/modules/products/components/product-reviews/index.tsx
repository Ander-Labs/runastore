import {
  getProductReviewStats,
  getProductReviews,
} from "@lib/data/product-reviews"
import type { ProductReview } from "@lib/data/product-reviews"
import ReviewForm from "./review-form"

export default async function ProductReviews({ productId }: { productId: string }) {
  const [result, statsResult] = await Promise.all([
    getProductReviews(productId),
    getProductReviewStats(productId),
  ])
  const reviews = result.reviews ?? result.product_reviews ?? []
  const stats = statsResult.stats ?? statsResult
  const averageRating = Number(stats.average_rating ?? 0)
  const reviewCount = stats.review_count ?? stats.count ?? result.count ?? reviews.length

  return (
    <section className="content-container my-16" aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="text-2xl font-semibold">Opiniones de clientes</h2>
      <p className="mt-2 text-sm text-gray-600">
        {reviewCount > 0
          ? `${averageRating.toFixed(1)} de 5 · ${reviewCount} reseña${reviewCount === 1 ? "" : "s"}`
          : "Aún no hay calificaciones."}
      </p>
      {reviews.length ? (
        <div className="mt-6 divide-y">
          {reviews.map((review: ProductReview) => (
            <article key={review.id} className="py-5">
              <p aria-label={`${review.rating} de 5 estrellas`} className="text-amber-600">
                {"★".repeat(Math.max(0, Math.min(5, review.rating)))}
                {"☆".repeat(5 - Math.max(0, Math.min(5, review.rating)))}
              </p>
              {review.title ? <h3 className="mt-1 font-medium">{review.title}</h3> : null}
              <p className="mt-2 text-sm">{review.content}</p>
              <p className="mt-2 text-xs text-gray-500">
                {review.first_name} {review.last_name}
              </p>
              {review.response?.content ? (
                <p className="mt-3 rounded bg-gray-50 p-3 text-sm">
                  Respuesta de la tienda: {review.response.content}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-gray-600">Aún no hay reseñas. Sé la primera persona en opinar.</p>
      )}
      <ReviewForm productId={productId} />
    </section>
  )
}
