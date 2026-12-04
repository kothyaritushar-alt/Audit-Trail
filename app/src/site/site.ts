// Shared script for the website pages (founding offer and policies).
// The text of every page is plain HTML, so it reads fine without JavaScript.
// This script only loads the fonts and styles and wires up the checkout button.
import '@fontsource/big-shoulders-display/800'
import '@fontsource/big-shoulders-display/900'
import '@fontsource/atkinson-hyperlegible-next/400.css'
import '@fontsource/atkinson-hyperlegible-next/700.css'
import '@fontsource/kalam/400.css'
import './site.css'

const checkoutUrl = import.meta.env.VITE_RAZORPAY_URL ?? ''
const checkoutReady = /^https:\/\//.test(checkoutUrl)

// Every page sits one folder below the site root (for example /founders/).
document.documentElement.style.setProperty('--hero-art', `url("${new URL('../art/keyart.jpg', location.href).href}")`)

// Checkout buttons: send buyers to the Razorpay Payment Page. Until that link
// exists, show the button as not yet open instead of linking nowhere.
for (const a of document.querySelectorAll<HTMLAnchorElement>('a[data-checkout]')) {
  if (checkoutReady) {
    a.href = checkoutUrl
    a.rel = 'noopener'
  } else {
    a.removeAttribute('href')
    a.setAttribute('aria-disabled', 'true')
    a.textContent = 'Founding seats open soon'
  }
}
