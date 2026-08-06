import { getShop } from "./services"
import type { Shop } from "./services"

/** Degrades to null so the footer still renders during a storefront outage. */
export async function loadShop(): Promise<Shop | null> {
  try {
    return await getShop()
  } catch (error) {
    console.error("[shop] could not load shop details:", error)
    return null
  }
}
