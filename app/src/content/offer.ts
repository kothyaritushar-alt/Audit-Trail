// The Founding Member offer, read from app/.env so the game and the website pages
// always show the same price, seats and dates.
const env = import.meta.env

export const OFFER = {
  price: String(env.VITE_OFFER_PRICE ?? ''),
  seats: String(env.VITE_OFFER_SEATS ?? ''),
  floor6Date: String(env.VITE_OFFER_FLOOR6_DATE ?? ''),
  refundDays: String(env.VITE_OFFER_REFUND_DAYS ?? ''),
  /** Relative to the game's own address, so it works on any host. */
  url: './founders/',
}
