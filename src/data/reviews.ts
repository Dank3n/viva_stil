import { mapsUrl } from './gallery'

/**
 * Profil Google Maps — Viva Stil (Bd. Octavian Goga 22).
 * CID: 0xdcfaaacdda79d738 → 15923227233632245560
 */
export const GOOGLE_PLACE_CID = '15923227233632245560'

export const googleReviews = {
  rating: 4.5,
  count: 211,
  mapsUrl,
  /**
   * Deschide dialogul „Scrie o recenzie” pe Google (necesită cont Google).
   * Google nu oferă API public pentru a publica recenzii automat din app.
   */
  writeReviewUrl: `https://www.google.com/search?q=Viva+Stil+Octavian+Goga&ludocid=${GOOGLE_PLACE_CID}#lrd=0x40b1ff1fbd0fe4d9:0xdcfaaacdda79d738,3,,,`,
} as const

export function getGoogleWriteReviewUrl(): string {
  return googleReviews.writeReviewUrl
}
