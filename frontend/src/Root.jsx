import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react'
import LandingPage from './LandingPage.jsx'

import './MapAvailability.css'

const App = lazy(() => import('./App.jsx'))
const phoneViewport = window.matchMedia(
  '(max-width: 640px), (pointer: coarse) and (max-height: 480px)',
)

function subscribeToPhoneViewport(onChange) {
  phoneViewport.addEventListener('change', onChange)
  return () => phoneViewport.removeEventListener('change', onChange)
}

function MapRoute({ routeUrl, onNavigate }) {
  const isPhone = useSyncExternalStore(subscribeToPhoneViewport, () => phoneViewport.matches)

  if (isPhone) {
    return (
      <main className="map-availability">
        <section aria-labelledby="map-availability-title">
          <p className="map-availability-brand">PU Path</p>
          <h1 id="map-availability-title">Open the map on a laptop or desktop</h1>
          <p>The interactive 3D campus map is available on larger screens. Open this same link on your computer to continue.</p>
          <a href="/" onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            onNavigate('/')
          }}>Back to homepage</a>
        </section>
      </main>
    )
  }
  return (
    <Suspense fallback={<p className="map-availability" role="status">Loading campus map…</p>}>
      <App key={routeUrl} onNavigate={onNavigate} />
    </Suspense>
  )
}

function getRouteUrl() {
  return `${window.location.pathname}${window.location.search}`
}

export default function Root() {
  const [routeUrl, setRouteUrl] = useState(getRouteUrl)

  useEffect(() => {
    const onPopState = () => setRouteUrl(getRouteUrl())
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  function navigate(to) {
    if (to === getRouteUrl()) return
    window.history.pushState({}, '', to)
    setRouteUrl(getRouteUrl())
    window.scrollTo(0, 0)
  }

  const pathname = routeUrl.split('?')[0].replace(/\/+$/, '') || '/'
  if (pathname === '/map') {
    return <MapRoute routeUrl={routeUrl} onNavigate={navigate} />
  }
  return <LandingPage onNavigate={navigate} />
}
