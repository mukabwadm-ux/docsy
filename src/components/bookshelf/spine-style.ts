/**
 * Deterministic spine looks for a product.
 *
 * A product has no "spine colour" column, and adding one would make the seller
 * choose something purely decorative for every upload. Instead the look is
 * derived from the product id: stable across renders and deploys (so the shelf
 * does not reshuffle its colours on every ISR refresh), varied across products,
 * and free.
 */

export interface SpineStyle {
  /** Cloth colour of the binding. */
  color: string
  /** Title ink on that cloth — light on dark bindings, dark on the pale ones. */
  ink: string
  /** Spine width in px at desktop scale. */
  width: number
  /** Book height in px at desktop scale. */
  height: number
  /** Which ornament sits at the foot of the spine. */
  ornament: 'diamond' | 'dot' | 'star'
}

/** Muted bookbinding cloths. Saturated colours would fight the one red CTA. */
const CLOTHS: { color: string; ink: string }[] = [
  { color: '#2F4A3A', ink: '#F3E9D2' }, // forest
  { color: '#8E3B2F', ink: '#F6E7D0' }, // brick
  { color: '#C08A2E', ink: '#2A2019' }, // mustard
  { color: '#2E5E73', ink: '#F1E8D6' }, // slate blue
  { color: '#4A3426', ink: '#EBD9B8' }, // chocolate
  { color: '#4E3346', ink: '#F0E2D6' }, // plum
  { color: '#2C3A5E', ink: '#EEE4CF' }, // navy
  { color: '#6B7B5A', ink: '#F5EEDC' }, // sage
  { color: '#E6DCC6', ink: '#3A2E24' }, // natural linen
  { color: '#A8692F', ink: '#FBF1DF' }, // ochre
]

const ORNAMENTS: SpineStyle['ornament'][] = ['diamond', 'dot', 'star']

/** FNV-1a. Tiny, stable, and well spread for short strings like UUIDs. */
function hash(input: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

export function spineStyle(id: string, index: number): SpineStyle {
  const h = hash(id)
  // Cloth comes from the book's position, not its hash: hashing eight ids into
  // ten colours clumps (the first try put five slate-blue books side by side),
  // while stepping by a stride coprime to the palette size never repeats a
  // colour until all ten are used. Size and ornament still come from the id.
  const cloth = CLOTHS[(index * 7 + 3) % CLOTHS.length]
  return {
    ...cloth,
    width: 44 + (h % 5) * 4, // 44–60
    height: 236 + ((h >>> 8) % 6) * 10, // 236–286
    ornament: ORNAMENTS[(h >>> 16) % ORNAMENTS.length],
  }
}
