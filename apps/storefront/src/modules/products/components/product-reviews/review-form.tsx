"use client"

import { submitProductReview } from "@lib/data/product-reviews"
import { FormEvent, useState } from "react"

export default function ReviewForm({ productId }: { productId: string }) {
  const [message, setMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    setIsSubmitting(true)
    const result = await submitProductReview(new FormData(form))
    setMessage(result.message)
    setIsSubmitting(false)
    if (result.success) form.reset()
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 grid gap-3">
      <input type="hidden" name="product_id" value={productId} />
      <div className="grid gap-3 sm:grid-cols-2">
        <input name="first_name" required placeholder="Nombre" className="rounded border p-2" />
        <input name="last_name" required placeholder="Apellido" className="rounded border p-2" />
      </div>
      <input name="title" placeholder="Título (opcional)" className="rounded border p-2" />
      <select name="rating" required defaultValue="5" className="rounded border p-2">
        <option value="5">5 estrellas</option>
        <option value="4">4 estrellas</option>
        <option value="3">3 estrellas</option>
        <option value="2">2 estrellas</option>
        <option value="1">1 estrella</option>
      </select>
      <textarea name="content" required minLength={3} placeholder="Cuéntanos tu experiencia" className="min-h-24 rounded border p-2" />
      <button type="submit" disabled={isSubmitting} className="w-fit rounded bg-gray-900 px-4 py-2 text-white disabled:opacity-50">
        {isSubmitting ? "Enviando…" : "Enviar reseña"}
      </button>
      {message ? <p role="status" className="text-sm">{message}</p> : null}
    </form>
  )
}
