import { NextRequest, NextResponse } from "next/server"
import { revalidateTag } from "next/cache"

const allowedTags = new Set(["products", "categories"])

export async function GET(request: NextRequest) {
  const requestedTags = (request.nextUrl.searchParams.get("tags") ?? "products")
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
  const tags = requestedTags.filter((tag) => allowedTags.has(tag))

  if (!tags.length || tags.length !== requestedTags.length) {
    return NextResponse.json(
      { revalidated: false, error: "Unsupported cache tag" },
      { status: 400 }
    )
  }

  for (const tag of tags) {
    revalidateTag(tag, "max")
  }

  return NextResponse.json({ revalidated: true, tags })
}
