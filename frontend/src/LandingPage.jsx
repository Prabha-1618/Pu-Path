import { useMemo } from 'react'
import CampusModel from './CampusModel'
import IndoorFloorView from './IndoorFloorView'
import { findNearestWashroom, findRoute, getWashroomsWithDistances } from './navigation'
import appIcon from './assets/PU Path App Icon.svg'
import darkWordmark from './assets/pupath-wordmark.svg'
import whiteWordmark from './assets/pupath-wordmark-white.svg'
import './LandingPage.css'

const TOP_LINE_TEXT = 'From campus gate'
const BOTTOM_LINE_TEXT = 'to classroom door.'
const TOP_LINE_CHAR_COUNT = TOP_LINE_TEXT.replace(/\s+/g, '').length

function buildBlurWords(text, startIndex = 0) {
  let cursor = startIndex
  return text.split(' ').map((word) => ({
    word,
    letters: [...word].map((char) => ({
      char,
      delayMs: cursor++ * 50,
    })),
  }))
}

const TOP_LINE_WORDS = buildBlurWords(TOP_LINE_TEXT, 0)
const BOTTOM_LINE_WORDS = buildBlurWords(BOTTOM_LINE_TEXT, TOP_LINE_CHAR_COUNT)

function BlurHeadingText({ words }) {
  return words.map((entry, wordIdx) => (
    <span key={`${entry.word}-${wordIdx}`}>
      {wordIdx > 0 ? ' ' : null}
      <span className="hero-word">
        {entry.letters.map((item, charIdx) => (
          <span
            key={charIdx}
            className="hero-letter"
            style={{ '--char-delay': `${item.delayMs}ms` }}
          >
            {item.char}
          </span>
        ))}
      </span>
    </span>
  ))
}

function ArrowUpRight() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 14L14 6" />
      <path d="M7 6h7v7" />
    </svg>
  )
}

function DottedRouteAccent() {
  return (
    <svg
      className="hero-dotted-route"
      viewBox="0 0 320 64"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M22 44C82 44 108 18 164 20C218 22 240 44 298 22"
        stroke="#2457E8"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="1 10"
      />
      <circle cx="22" cy="44" r="9" fill="#FFFFFF" stroke="#2457E8" strokeWidth="4" />
      <circle cx="298" cy="22" r="9" fill="#2457E8" />
      <circle cx="298" cy="22" r="3.5" fill="#FFFFFF" />
    </svg>
  )
}

const noop = () => {}

export default function LandingPage({ onNavigate }) {
  const lab407Route = useMemo(() => findRoute('gate', 'lab_407'), [])
  const nearestWashroom = useMemo(() => findNearestWashroom('lab_407'), [])
  const washroomsByFloor = useMemo(() => getWashroomsWithDistances('lab_407'), [])

  function handleLinkClick(event, to) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    onNavigate(to)
  }

  function handleBackToTop(event) {
    event.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div id="top" className="landing-page">
      <div className="landing-top-strip">
        Poornima University · Campus navigation prototype
      </div>

      <div className="landing-shell">
        <header className="landing-header" aria-label="Primary">
          <a
            href="/"
            className="landing-brand"
            onClick={(event) => handleLinkClick(event, '/')}
          >
            <img className="landing-brand-icon" src={appIcon} alt="" width={28} height={28} />
            <img className="landing-brand-wordmark" src={darkWordmark} alt="PU Path" width={71} height={22} />
          </a>

          <a
            href="/map"
            className="landing-cta"
            onClick={(event) => handleLinkClick(event, '/map')}
          >
            <span>Open Campus Map</span>
            <span aria-hidden="true">↗</span>
          </a>
        </header>

        <section className="landing-hero" aria-label="Introduction">
          <div className="hero-intro">
            <p className="landing-lead">
              Find classrooms, labs, offices and washrooms at Poornima University on an interactive 3D map.
            </p>
            <div className="hero-actions">
              <a
                href="/map"
                className="hero-btn-primary"
                onClick={(event) => handleLinkClick(event, '/map')}
              >
                Open Campus Map
              </a>
              <a
                href="/map?dest=lab_407"
                className="hero-btn-secondary"
                onClick={(event) => handleLinkClick(event, '/map?dest=lab_407')}
              >
                Try Lab 407
              </a>
            </div>
          </div>

          <h1 className="hero-title-top" aria-label="From campus gate to classroom door.">
            <span aria-hidden="true">
              <BlurHeadingText words={TOP_LINE_WORDS} />
            </span>
          </h1>

          <div className="hero-title-bottom-row" aria-hidden="true">
            <p className="hero-title-bottom">
              <BlurHeadingText words={BOTTOM_LINE_WORDS} />
            </p>
            <DottedRouteAccent />
          </div>
        </section>

        <section className="landing-cards" aria-label="Quick navigation shortcuts">
          {/* Card 1: Ice Blue */}
          <a
            href="/map?dest=lab_407"
            className="landing-card card-ice"
            onClick={(event) => handleLinkClick(event, '/map?dest=lab_407')}
          >
            <div className="landing-card-head">
              <div>
                <h2>Find Lab 407</h2>
                <p>Main Gate to the fourth-floor lab.</p>
              </div>
              <span className="landing-card-arrow" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </div>

            <div className="landing-preview-frame preview-floor" aria-hidden="true">
              <div className="preview-scale-floor">
                <IndoorFloorView
                  buildingKey="blockA"
                  level="4"
                  onSelectLevel={noop}
                  onBackToMap={noop}
                  activeRoute={lab407Route}
                />
              </div>
            </div>
          </a>

          {/* Card 2: Lavender */}
          <a
            href="/map?search=washroom"
            className="landing-card card-lavender"
            onClick={(event) => handleLinkClick(event, '/map?search=washroom')}
          >
            <div className="landing-card-head">
              <div>
                <h2>Find a washroom</h2>
                <p>See the closest mapped washroom from your starting point.</p>
              </div>
              <span className="landing-card-arrow" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </div>

            <div className="landing-preview-frame preview-washroom" aria-hidden="true">
              <div className="preview-washroom-ui">
                <div className="preview-search-bar">
                  <span className="search-icon" />
                  <span>washroom</span>
                </div>
                <div className="preview-washroom-hit">
                  <strong>Nearest washroom</strong>
                  <span>
                    Floor {nearestWashroom?.level ?? '4'} · ~{nearestWashroom?.distanceMeters ?? 17} m walking
                  </span>
                </div>
                <div className="preview-washroom-floors">
                  {washroomsByFloor.map((w) => (
                    <div
                      key={w.id}
                      className={w.id === nearestWashroom?.id ? 'preview-floor-chip is-best' : 'preview-floor-chip'}
                    >
                      <strong>Floor {w.level}</strong>
                      <span>{w.distanceMeters} m{w.id === nearestWashroom?.id ? ' · Nearest' : ''}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </a>

          {/* Card 3: Soft Peach */}
          <a
            href="/map"
            className="landing-card card-peach"
            onClick={(event) => handleLinkClick(event, '/map')}
          >
            <div className="landing-card-head">
              <div>
                <h2>Explore campus</h2>
                <p>Find the library, courts, cafes and more.</p>
              </div>
              <span className="landing-card-arrow" aria-hidden="true">
                <ArrowUpRight />
              </span>
            </div>

            <div className="landing-preview-frame preview-map" aria-hidden="true">
              <CampusModel preview onSelect={noop} />
            </div>
          </a>
        </section>
      </div>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="footer-top-row">
            <p className="footer-tagline">PU Path · A student-built hackathon prototype</p>
            <div className="footer-links">
              <a href="/map" onClick={(event) => handleLinkClick(event, '/map')}>Open Map</a>
              <a href="#top" onClick={handleBackToTop}>Back to top ↑</a>
            </div>
          </div>

          <div className="footer-brand-lockup">
            <img className="footer-brand-icon" src={appIcon} alt="" width={120} height={120} />
            <img className="footer-brand-wordmark" src={whiteWordmark} alt="PU Path" width={820} height={256} />
          </div>

          <div className="footer-bottom-row">
            <span>Sample layouts are marked in the map · Independent student prototype</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
