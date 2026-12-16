import Image from 'next/image'
import Link from 'next/link'
import { FileText } from 'lucide-react'
import { StarRating } from '@/components/star-rating'
import { WishlistButton } from '@/components/wishlist-button'
import { Badge } from '@/components/ui/badge'
import { Price } from '@/components/price'
import { discountPercent, fileTypeLabel } from '@/lib/format'
import { getRates } from '@/lib/currency'
import type { Product } from '@/lib/types'

export async function ProductCard({
  product,
  priority = false,
  // No default: passing an explicit false would stop WishlistButton resolving
  // its own state, which is what lets a page stay statically prerendered.
  savedInWishlist,
}: {
  product: Product
  priority?: boolean
  savedInWishlist?: boolean
}) {
  const cover = product.preview_image_url ?? product.product_images?.[0]?.image_url ?? null
  const off = discountPercent(product.price, product.compare_at_price)
  // Cached by the shared public client, so a grid of cards costs one fetch.
  const rates = await getRates()

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cta focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      {/* The cover as a bound book: a darker hinge down the left, the page block
          on the fore-edge, and a lift on hover like a book drawn off a table. */}
      <div className="relative mr-[6px] transition-transform duration-300 group-hover:-translate-y-1.5">
        <span
          aria-hidden
          className="absolute inset-y-[5px] -right-[6px] w-[6px] rounded-r-[2px] bg-[repeating-linear-gradient(90deg,#fbf6ea_0_1px,#e2d6bd_1px_2px)] shadow-[2px_0_3px_rgb(0_0_0/0.12)]"
        />
      <div className="relative aspect-cover overflow-hidden rounded-l-[3px] rounded-r-[5px] bg-brand-tan shadow-book transition-shadow duration-300 group-hover:shadow-[0_26px_34px_-14px_rgb(42_32_25/0.5),0_6px_10px_-6px_rgb(42_32_25/0.3)]">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[14px] bg-gradient-to-r from-black/35 via-black/10 to-transparent"
        />
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-[10px] z-10 w-px bg-white/25" />
        <WishlistButton productId={product.id} saved={savedInWishlist} />
        {cover ? (
          <Image
            src={cover}
            alt={product.title}
            fill
            // Two columns on phones, up to four on desktop. Getting this wrong
            // is invisible locally and doubles image bytes on a real phone.
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            priority={priority}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <FileText className="h-10 w-10 text-brand-tan" aria-hidden />
          </div>
        )}

        {off !== null && (
          <Badge variant="cta" className="absolute left-5 top-3 z-10">
            {off}% off
          </Badge>
        )}
        {product.is_featured && off === null && (
          <Badge variant="dark" className="absolute left-5 top-3 z-10">
            Featured
          </Badge>
        )}
      </div>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-4">
        {product.file_type && (
          <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.24em] text-brand-gold">
            {fileTypeLabel(product.file_type)}
          </p>
        )}

        <h3 className="mt-1.5 line-clamp-2 text-[17px] leading-snug transition-colors group-hover:text-brand-cta">
          {product.title}
        </h3>

        {product.rating_count > 0 ? (
          <div className="mt-2">
            <StarRating value={product.rating_avg} count={product.rating_count} size="sm" />
          </div>
        ) : (
          product.sales_count > 0 && (
            <p className="mt-2 font-heading text-xs font-bold uppercase tracking-wide text-brand-body/70">
              {product.sales_count.toLocaleString('en-US')} sold
            </p>
          )
        )}

        <div className="mt-auto flex items-end gap-2 pt-3">
          <Price
            usd={product.price}
            rates={rates}
            className="font-heading text-lg font-semibold text-brand-heading"
          />
          {product.compare_at_price && product.compare_at_price > product.price && (
            <Price
              usd={product.compare_at_price}
              rates={rates}
              strike
              className="font-heading text-sm text-brand-body/60"
            />
          )}
        </div>
      </div>
    </Link>
  )
}
