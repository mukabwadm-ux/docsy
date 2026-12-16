import Link from 'next/link'
import { BookOpen } from 'lucide-react'
import { SearchAutocomplete } from '@/components/search-autocomplete'
import { getCategories } from '@/lib/queries'

/**
 * Minimal nav, per the reference: wordmark, a short category list, search.
 *
 * There is deliberately no cart and no account menu. Every product is a
 * single-item purchase, so a cart would be a step that exists only to be
 * clicked through, and an account has nothing to hold until real checkout
 * issues download tokens.
 */
export async function SiteHeader() {
  const categories = await getCategories()

  return (
    <header className="sticky top-0 z-40 border-b border-wood/25 bg-[#F7F0E2]/95 backdrop-blur supports-[backdrop-filter]:bg-[#F7F0E2]/80">
      <div className="container flex h-16 items-center gap-6">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-brand-gold/60 text-brand-cta">
            <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </span>
          <span className="font-heading text-[26px] font-semibold italic tracking-tight text-brand-heading">
            Docsy
          </span>
        </Link>

        <nav className="hidden flex-1 items-center gap-6 md:flex">
          <Link
            href="/products"
            className="font-heading text-[15px] font-medium text-brand-heading transition-colors hover:text-brand-cta"
          >
            All products
          </Link>
          {categories.slice(0, 4).map((c) => (
            <Link
              key={c.id}
              href={`/products?category=${c.slug}`}
              className="font-heading text-[15px] text-brand-body transition-colors hover:text-brand-cta"
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="ml-auto md:ml-0">
          <SearchAutocomplete variant="header" />
        </div>
      </div>

      <nav className="flex gap-4 overflow-x-auto border-t border-wood/20 px-4 py-2 no-scrollbar md:hidden">
        <Link
          href="/products"
          className="shrink-0 font-heading text-sm font-medium text-brand-heading"
        >
          All
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/products?category=${c.slug}`}
            className="shrink-0 font-heading text-sm text-brand-body"
          >
            {c.name}
          </Link>
        ))}
      </nav>
    </header>
  )
}
