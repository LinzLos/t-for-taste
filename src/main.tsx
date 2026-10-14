import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import '@fontsource/literata/400.css'
import '@fontsource/literata/400-italic.css'
import '@fontsource/literata/700.css'
import '@fontsource/abril-fatface/400.css' // display candidates, behind ?display=
import '@fontsource/bevan/400.css'
// body-serif candidates, behind ?body=
import '@fontsource/libre-caslon-text/400.css'
import '@fontsource/libre-caslon-text/400-italic.css'
import '@fontsource/libre-caslon-text/700.css'
import '@fontsource/libre-baskerville/400.css'
import '@fontsource/libre-baskerville/400-italic.css'
import '@fontsource/libre-baskerville/700.css'
import '@fontsource/eb-garamond/400.css'
import '@fontsource/eb-garamond/400-italic.css'
import '@fontsource/eb-garamond/700.css'
import '@fontsource/newsreader/400.css'
import '@fontsource/newsreader/400-italic.css'
import '@fontsource/newsreader/700.css'
import '@fontsource/bitter/400.css'
import '@fontsource/bitter/400-italic.css'
import '@fontsource/bitter/700.css'
import '@fontsource/courier-prime/400.css'
import '@fontsource/courier-prime/700.css'
import '@fontsource/fredoka/400.css'
import '@fontsource/fredoka/600.css'
import '@fontsource/fredoka/700.css'
import '@fontsource/monofett/400.css'
import './chassis/chassis.css'

// The fake microphone, for building the voice episodes without talking to the screen. Behind a flag
// AND behind import.meta.env.DEV, which Vite folds to false in a production build and drops the
// import with it — a switch that makes the microphone appear to work must never reach the live site.
// The router keeps the query in the hash, so that is where the flag is.
if (import.meta.env.DEV && /[?&]fake\b/.test(location.hash + location.search)) {
  const { installFakeVoice } = await import('./composer/fake-voice')
  installFakeVoice()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
