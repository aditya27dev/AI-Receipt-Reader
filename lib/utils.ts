import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Receipt } from "@/lib/schemas"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Trigger a file download from an API route that responds with Content-Disposition: attachment. */
export function downloadFile(url: string) {
  const a = document.createElement("a")
  a.href = url
  a.rel = "noopener"
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/** A receipt's category is the category of its highest-spend line item. */
export function receiptCategory(r: Pick<Receipt, "items">): string {
  const byCat: Record<string, number> = {}
  for (const item of r.items ?? []) {
    const c = (item.category || "other").toLowerCase()
    byCat[c] = (byCat[c] || 0) + (Number(item.totalPrice) || 0)
  }
  return Object.entries(byCat).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "other"
}
