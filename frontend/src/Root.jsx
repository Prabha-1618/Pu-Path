import { useEffect, useState } from 'react'
import App from './App.jsx'
import LandingPage from './LandingPage.jsx'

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
    return <App key={routeUrl} />
  }
  return <LandingPage onNavigate={navigate} />
}
