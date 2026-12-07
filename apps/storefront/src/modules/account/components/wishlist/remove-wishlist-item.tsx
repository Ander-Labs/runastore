"use client"

import { removeWishlistItem } from "@lib/data/wishlist"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function RemoveWishlistItem({
  wishlistId,
  itemId,
}: {
  wishlistId: string
  itemId: string
}) {
  const router = useRouter()
  const [isRemoving, setIsRemoving] = useState(false)
  const [error, setError] = useState("")

  const remove = async () => {
    setIsRemoving(true)
    setError("")
    const result = await removeWishlistItem(wishlistId, itemId)
    if (result.success) router.refresh()
    else setError(result.message)
    setIsRemoving(false)
  }

  return (
    <div>
      <button
        type="button"
        onClick={remove}
        disabled={isRemoving}
        className="text-sm underline disabled:opacity-50"
      >
        {isRemoving ? "Quitando…" : "Quitar de favoritos"}
      </button>
      {error ? <p role="alert" className="mt-1 text-sm text-red-600">{error}</p> : null}
    </div>
  )
}
