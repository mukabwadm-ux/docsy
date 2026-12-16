import Link from 'next/link'
import { ArrowRight, BookOpen, FileText, LayoutTemplate, Palette, PenTool, Sparkles } from 'lucide-react'
import { Bookshelf } from '@/components/bookshelf'
import { ProductGrid } from '@/components/product-grid'
import { SearchAutocomplete } from '@/components/search-autocomplete'
import { Button } from '@/components/ui/button'
import { getCategoriesWithCounts, getFeaturedProducts, getLatestProducts } from '@/lib/queries'
import type { Product } from '@/lib/types'

export const revalidate = 60

/** Category icon names map to lucide components here — the DB stores a string. */
const ICONS: Record<string, typeof BookOpen> = {
  'book-open': BookOpen,
  'layout-template': LayoutTemplate,
  palette: Palette,
  'pen-tool': PenTool,
  'file-text': FileText,
  sparkles: Sparkles,
}

/** More than this and the spines get too thin to read on a laptop. */
const SHELF_SIZE = 11

export default async function HomePage() {
  const [featured, latest, categories] = await Promise.all([
    getFeaturedProducts(8),
    getLatestProducts(12),
    getCategoriesWithCounts(),
  ])

  // The shelf shows the featured books first and tops up with the newest, so it
  // looks full on launch day before anything has been marked featured.
  const seen = new Set<string>()
  const shelf: Product[] = []
  for (const p of [...featured, ...latest]) {
    if (shelf.length >= SHELF_SIZE || seen.has(p.id)) continue
    seen.add(p.id)
    shelf.push(p)
  }

  const hasCatalog = latest.length > 0
  const heroRow = featured.length > 0 ? featured : latest

  return (
    <>
      {/* ------------------------------------------------- reading room */}
      {/* overflow-clip, not -hidden: the window light hangs off the right edge, and
          an overflow-hidden box is still scrollable, so focusing a spine scrolled
          the whole hero sideways by the overhang. */}
      <section className="reading-room relative overflow-clip border-b border-wood/30">
        <div aria-hidden className="window-light pointer-events-none absolute -right-24 -top-10 h-[520px] w-[620px] opacity-[0.16]" />

        <div className="container relative pb-12 pt-10 sm:pt-14">
          <div className="mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-heading/10 bg-white/60 px-3.5 py-1 font-heading text-xs text-brand-heading shadow-sm backdrop-blur">
              Docsy
              <span className="h-3 w-px bg-brand-heading/20" aria-hidden />
              <span className="text-brand-body/80">The shelf</span>
            </p>

            <h1 className="mt-5 text-[40px] leading-[1.05] sm:text-6xl lg:text-[68px]">
              The <em className="font-medium italic text-brand-cta">Working</em> Shelf
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-brand-body">
              Playbooks and templates for the early mornings, the late nights, and everything
              you&rsquo;re building in between.
            </p>
          </div>

          {shelf.length > 0 ? (
            <div className="mt-6 sm:mt-8">
              <Bookshelf products={shelf} featuredId={featured[0]?.id} />
            </div>
          ) : (
            <div className="mx-auto mt-12 max-w-md text-center">
              <h2 className="text-2xl">The shelves are still being stocked</h2>
              <p className="mt-3 text-brand-body">
                No products are published yet. Add your first one from the admin panel and it
                will appear here.
              </p>
              <Button asChild variant="outline" size="lg" className="mt-6">
                <Link href="/admin">Go to admin</Link>
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* ---------------------------------------------------- the desk */}
      <section className="border-b border-border bg-brand-cream/70">
        <div className="container flex flex-col items-center gap-5 py-8 lg:flex-row lg:justify-between">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-2 font-heading text-sm italic text-brand-body">
            <li>Instant download</li>
            <li aria-hidden className="text-brand-gold">
              ✦
            </li>
            <li>Yours to keep</li>
            <li aria-hidden className="text-brand-gold">
              ✦
            </li>
            <li>Free updates</li>
          </ul>
          <div className="w-full max-w-md">
            <SearchAutocomplete variant="hero" />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------ featured */}
      {heroRow.length > 0 && (
        <section className="container py-16">
          <SectionHeading
            eyebrow="Staff picks"
            title={featured.length > 0 ? 'Recommended reading' : 'New on the shelf'}
            href="/products"
            linkLabel="Browse the whole shop"
          />
          <div className="mt-10">
            <ProductGrid products={heroRow} priorityCount={0} />
          </div>
        </section>
      )}

      {/* ---------------------------------------------------- categories */}
      {categories.length > 0 && (
        <section className="reading-room border-y border-wood/25 py-16">
          <div className="container">
            <SectionHeading eyebrow="Find your aisle" title="Browse the sections" />

            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {categories.map((c) => {
                const Icon = ICONS[c.icon ?? ''] ?? FileText
                return (
                  <Link
                    key={c.id}
                    href={`/products?category=${c.slug}`}
                    className="group relative flex flex-col items-center gap-3 rounded-md border border-wood/30 bg-[#FBF5E8] px-5 pb-5 pt-6 text-center shadow-[0_1px_0_rgb(255_255_255/0.7)_inset,0_8px_18px_-12px_rgb(42_32_25/0.35)] transition-all hover:-translate-y-0.5 hover:border-brand-gold"
                  >
                    {/* The brass label holder on a library shelf. */}
                    <span aria-hidden className="absolute inset-x-6 top-0 h-[3px] rounded-b bg-gradient-to-r from-[#a97f3c] via-[#e2c27f] to-[#a97f3c]" />
                    <Icon className="h-6 w-6 text-brand-gold transition-colors group-hover:text-brand-cta" strokeWidth={1.5} aria-hidden />
                    <div>
                      <h3 className="text-lg transition-colors group-hover:text-brand-cta">{c.name}</h3>
                      <p className="mt-0.5 font-heading text-xs italic text-brand-body/70">
                        {c.product_count} {c.product_count === 1 ? 'title' : 'titles'}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* --------------------------------------------------------- latest */}
      {hasCatalog && featured.length > 0 && (
        <section className="container py-16">
          <SectionHeading eyebrow="Fresh ink" title="Just added" />
          <div className="mt-10">
            <ProductGrid products={latest.slice(0, 8)} />
          </div>
        </section>
      )}
    </>
  )
}

function SectionHeading({
  eyebrow,
  title,
  href,
  linkLabel,
}: {
  eyebrow: string
  title: string
  href?: string
  linkLabel?: string
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="font-heading text-xs font-semibold uppercase tracking-[0.28em] text-brand-gold">
          {eyebrow}
        </p>
        <h2 className="mt-2 text-3xl sm:text-4xl">{title}</h2>
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 font-heading text-sm italic text-brand-cta hover:underline"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </div>
  )
}
