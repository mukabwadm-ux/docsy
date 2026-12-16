import { Price } from '@/components/price'
import { getRates } from '@/lib/currency'
import { fileTypeLabel } from '@/lib/format'
import type { Product } from '@/lib/types'
import { Shelf, type ShelfBook } from './shelf'
import { spineStyle } from './spine-style'

/**
 * The homepage shelf: every product as a cloth-bound book, one turned face-out.
 *
 * Split in two on purpose. This half is a Server Component, because prices are
 * rendered in both currencies against store rates read from the database, and
 * the currency module imports the server-side Supabase client. The interactive
 * half (`Shelf`) receives the prices as already-rendered nodes, so it never
 * needs to touch data, and the page stays statically prerendered.
 */
export async function Bookshelf({
  products,
  featuredId,
}: {
  products: Product[]
  /** Which book starts face-out; it is moved to the middle of the row. */
  featuredId?: string
}) {
  if (products.length === 0) return null
  const rates = await getRates()

  // The face-out book belongs in the middle of the row, where the eye lands,
  // with spines on both sides — not wherever it happened to sort.
  const ordered = [...products]
  const from = featuredId ? ordered.findIndex((p) => p.id === featuredId) : -1
  const middle = Math.floor((ordered.length - 1) / 2)
  if (from >= 0) ordered.splice(middle, 0, ...ordered.splice(from, 1))

  const books: ShelfBook[] = ordered.map((p, i) => ({
    id: p.id,
    href: `/products/${p.slug}`,
    title: p.title,
    kicker: p.file_type ? fileTypeLabel(p.file_type) : 'Docsy edition',
    blurb: p.short_description,
    cover: p.preview_image_url ?? p.product_images?.[0]?.image_url ?? null,
    price: (
      <Price usd={p.price} rates={rates} />
    ),
    compareAt:
      p.compare_at_price && p.compare_at_price > p.price ? (
        <Price usd={p.compare_at_price} rates={rates} strike />
      ) : null,
    style: spineStyle(p.id, i),
  }))

  return <Shelf books={books} initialIndex={middle} />
}
