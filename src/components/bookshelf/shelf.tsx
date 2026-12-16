'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { SpineStyle } from './spine-style'

export interface ShelfBook {
  id: string
  href: string
  title: string
  kicker: string
  blurb: string | null
  cover: string | null
  price: ReactNode
  compareAt: ReactNode | null
  style: SpineStyle
}

/** Face-out cover size at desktop scale; the shelf scales everything on phones. */
const COVER_W = 212
const COVER_H = 300

/**
 * A row of books on a plank. Exactly one stands face-out; choosing a spine
 * slides it out and turns it, while the one that was open turns back.
 *
 * The turn is a width transition, not a reorder: every book keeps its place,
 * and the open one widens from spine to cover, so its neighbours shuffle
 * aside the way real books would. The spine and the cover are both always in
 * the DOM and cross-fade, which is what keeps the animation from reflowing
 * the title text mid-turn.
 */
export function Shelf({ books, initialIndex }: { books: ShelfBook[]; initialIndex: number }) {
  const [active, setActive] = useState(initialIndex)
  const scroller = useRef<HTMLDivElement>(null)
  const bookRefs = useRef<(HTMLDivElement | null)[]>([])

  const open = useCallback(
    (i: number) => setActive(((i % books.length) + books.length) % books.length),
    [books.length]
  )

  // On a phone the shelf scrolls sideways; keep the open book in view.
  useEffect(() => {
    const el = bookRefs.current[active]
    const box = scroller.current
    if (!el || !box || box.scrollWidth <= box.clientWidth) return
    const target = el.offsetLeft - box.clientWidth / 2 + (COVER_W * 0.72) / 2
    box.scrollTo({ left: target, behavior: 'smooth' })
  }, [active])

  const current = books[active]

  return (
    <div className="relative">
      {/* ---------------------------------------------------------- books */}
      <div
        ref={scroller}
        className="shelf-scale no-scrollbar relative z-10 -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0"
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') open(active + 1)
          if (e.key === 'ArrowLeft') open(active - 1)
        }}
      >
        <div
          className="mx-auto flex w-max items-end gap-[3px] px-2 pt-6"
          role="list"
          aria-label="Books on the shelf"
        >
          <BookStack />

          {books.map((b, i) => {
            const isOpen = i === active
            return (
              <div
                key={b.id}
                ref={(el) => {
                  bookRefs.current[i] = el
                }}
                role="listitem"
                className="book relative shrink-0 [perspective:1200px]"
                data-open={isOpen || undefined}
                style={
                  {
                    '--w': `${isOpen ? COVER_W : b.style.width}px`,
                    '--h': `${isOpen ? COVER_H : b.style.height}px`,
                  } as CSSProperties
                }
              >
                {isOpen ? (
                  <Cover book={b} />
                ) : (
                  <button
                    type="button"
                    onClick={() => open(i)}
                    className="spine absolute rounded-[3px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-[#efe2cb]"
                    style={{ backgroundColor: b.style.color, color: b.style.ink }}
                    aria-label={`Take “${b.title}” off the shelf`}
                  >
                    <Spine book={b} />
                  </button>
                )}
              </div>
            )
          })}

          <Plant />
        </div>
      </div>

      {/* ---------------------------------------------------------- plank */}
      <div aria-hidden className="relative z-0 -mt-1">
        <div className="h-4 rounded-t-[2px] bg-gradient-to-b from-wood-light to-wood shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]" />
        <div className="h-3 bg-gradient-to-b from-wood-dark to-[#5e4027]" />
        <div className="mx-6 h-6 bg-gradient-to-b from-black/25 to-transparent blur-md" />
      </div>

      {/* -------------------------------------------------------- caption */}
      <div className="mx-auto mt-4 flex max-w-2xl flex-col items-center text-center" aria-live="polite">
        <p className="font-heading text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-body/70">
          Now open · {current.kicker}
        </p>
        <h2 className="mt-2 line-clamp-2 text-2xl leading-snug sm:text-[28px]">
          <Link href={current.href} className="hover:text-brand-cta">
            {current.title}
          </Link>
        </h2>
        {current.blurb && (
          <p className="mt-2 line-clamp-2 max-w-xl text-[15px] leading-relaxed text-brand-body">
            {current.blurb}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
          <button
            type="button"
            onClick={() => open(active - 1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-heading/15 text-brand-heading transition-colors hover:border-brand-heading/40 hover:bg-white/50"
            aria-label="Previous book"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden />
          </button>

          <div className="flex items-baseline gap-2 font-heading">
            <span className="text-2xl font-semibold text-brand-heading">{current.price}</span>
            {current.compareAt && (
              <span className="text-sm text-brand-body/60">{current.compareAt}</span>
            )}
          </div>

          <Link
            href={current.href}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-brand-cta px-6 font-heading text-sm font-semibold tracking-wide text-white shadow-cta transition-colors hover:bg-brand-accent"
          >
            Open the book
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>

          <button
            type="button"
            onClick={() => open(active + 1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-heading/15 text-brand-heading transition-colors hover:border-brand-heading/40 hover:bg-white/50"
            aria-label="Next book"
          >
            <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ spine */

function Spine({ book }: { book: ShelfBook }) {
  const { ornament } = book.style
  return (
    <span className="flex h-full flex-col items-center py-3">
      {/* Head bands */}
      <span className="w-full border-y border-current opacity-50" style={{ height: 5 }} />
      <span
        className="mt-3 flex-1 overflow-hidden font-heading text-[12px] font-semibold leading-tight tracking-wide [writing-mode:vertical-rl]"
        style={{ maxHeight: book.style.height - 92 }}
      >
        <span className="line-clamp-2">{book.title}</span>
      </span>
      <span className="mt-2 text-[10px] opacity-80" aria-hidden>
        {ornament === 'diamond' ? '◆' : ornament === 'star' ? '✦' : '●'}
      </span>
      <span className="mt-2 w-full border-y border-current opacity-50" style={{ height: 5 }} />
    </span>
  )
}

/* ------------------------------------------------------------------ cover */

function Cover({ book }: { book: ShelfBook }) {
  return (
    <Link
      href={book.href}
      className="cover absolute block rounded-r-[4px] rounded-l-[2px] bg-[#F3EBDA] text-brand-heading shadow-book focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold"
      aria-label={`${book.title} — open the book`}
    >
      {/* Page block peeking past the boards on the fore-edge. */}
      <span aria-hidden className="cover-pages" />
      {/* The binding: the spine's own cloth wraps round onto the front board. */}
      <span
        aria-hidden
        className="absolute inset-y-0 left-0 w-[14px] rounded-l-[2px]"
        style={{ backgroundColor: book.style.color }}
      />
      <span aria-hidden className="absolute inset-y-0 left-[14px] w-[3px] bg-gradient-to-r from-black/20 to-transparent" />

      <span className="absolute inset-y-0 left-[17px] right-0 flex flex-col items-center px-4 pb-4 pt-5 text-center">
        <span className="font-heading text-[9px] font-semibold uppercase tracking-[0.3em] text-brand-body/70">
          {book.kicker}
        </span>
        <span className="mt-2 line-clamp-3 font-heading text-[17px] font-medium leading-[1.15]">
          {book.title}
        </span>
        <span aria-hidden className="mt-2.5 h-px w-10 bg-brand-gold" />

        <span className="relative mt-3 w-full flex-1 overflow-hidden rounded-[3px] ring-1 ring-brand-gold/60 ring-offset-2 ring-offset-[#F3EBDA]">
          {book.cover ? (
            <Image
              src={book.cover}
              alt=""
              fill
              sizes="200px"
              className="object-cover [filter:sepia(0.18)_saturate(0.9)]"
              priority
            />
          ) : (
            <span className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,#f8e9c4,#c9a874)]" />
          )}
        </span>

        <span className="mt-3 font-heading text-[9px] font-semibold uppercase tracking-[0.3em] text-brand-body/70">
          Docsy
        </span>
      </span>
    </Link>
  )
}

/* ------------------------------------------------------------- set pieces */

/** A few volumes lying flat at the end of the row, the way real shelves fill up. */
function BookStack() {
  const flat = [
    { w: 96, h: 18, c: '#4A3426' },
    { w: 104, h: 22, c: '#2E5E73' },
    { w: 90, h: 16, c: '#C08A2E' },
  ]
  return (
    <div aria-hidden className="decor mr-3 hidden shrink-0 flex-col-reverse items-start sm:flex">
      {flat.map((b, i) => (
        <span
          key={i}
          className="block rounded-[2px] shadow-[0_2px_3px_rgb(0_0_0/0.18)]"
          style={{
            width: b.w,
            height: b.h,
            marginLeft: i * 4,
            background: `linear-gradient(180deg, rgb(255 255 255/0.14), transparent 40%, rgb(0 0 0/0.18)), ${b.c}`,
          }}
        />
      ))}
    </div>
  )
}

/** A small potted plant as a bookend. Pure CSS, decorative only. */
function Plant() {
  return (
    <div aria-hidden className="decor relative ml-4 hidden h-[150px] w-[92px] shrink-0 sm:block">
      {[
        'left-[38px] bottom-[52px] h-[86px] w-[26px] -rotate-[14deg]',
        'left-[46px] bottom-[50px] h-[96px] w-[24px] rotate-[10deg]',
        'left-[24px] bottom-[48px] h-[64px] w-[24px] -rotate-[38deg]',
        'left-[56px] bottom-[46px] h-[66px] w-[24px] rotate-[40deg]',
      ].map((cls, i) => (
        <span
          key={i}
          className={cn(
            'absolute origin-bottom rounded-[50%_50%_50%_50%/70%_70%_30%_30%] bg-gradient-to-t from-[#3f5d3a] to-[#7d9a5e]',
            cls
          )}
        />
      ))}
      <span className="absolute bottom-0 left-[18px] h-[54px] w-[62px] rounded-b-[14px] rounded-t-[4px] bg-gradient-to-b from-[#c97b56] to-[#9a5536] shadow-[inset_0_6px_0_rgb(255_255_255/0.12)]" />
    </div>
  )
}
