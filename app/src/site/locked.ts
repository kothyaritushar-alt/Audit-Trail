// The page shown when someone opens the Pro address without a founder's private link.
import './site'
import './pro-pages.css'

if (new URLSearchParams(location.search).get('link') === 'off') {
  document.getElementById('l-off')?.removeAttribute('hidden')
}
