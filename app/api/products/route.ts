import { NextRequest, NextResponse } from "next/server"
import { getProducts } from "@/features/products/services"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const first = Math.min(Number(searchParams.get("first") ?? 20), 250)
  const after = searchParams.get("after") ?? undefined
  const search = searchParams.get("q") ?? undefined

  try {
    const data = await getProducts({ first, after, search })
    return NextResponse.json(data)
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
