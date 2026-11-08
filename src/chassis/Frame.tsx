import { Suspense, useEffect, useState, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { pad, type EpisodeMeta, type Version } from '../episodes/types'
import { Stage } from './Stage'
import { Caption } from './Caption'
import { useReducedMotion } from './use-reduced-motion'
import { BeatsProvider } from './beats'
import { useBeats } from './use-beats'
import { Footer } from './Footer'

// Everything around an episode. `?record` strips it down to the bare stage
// with the mark, which is what gets screen-captured for LinkedIn.
export interface FrameProps { meta: EpisodeMeta; version: Version; versions: Version[]; children: ReactNode }

export function Frame(props: FrameProps) {
  return <BeatsProvider><FrameInner {...props} /></BeatsProvider>
}

// The versions of one problem, side by side. This is not navigation furniture — the series argues
// that taste is a set of decisions, and a decision is only legible against the thing it replaced.
// One version on its own has nothing to show, so the strip stays away until there are two.
function Versions({ meta, version, versions }: Omit<FrameProps, 'children'>) {
  if (versions.length < 2) return null
  return (
    <nav className="versions" aria-label={`versions of ${meta.title}`}>
      <ol>
        {versions.map(v => (
          <li key={v.v}>
            <Link to={`/${pad(meta.number)}/v${v.v}`} aria-current={v.v === version.v ? 'page' : undefined}>
              <b>v{v.v}</b> <span>{v.title}</span>
              {v.status === 'draft' && <i>draft</i>}
            </Link>
          </li>
        ))}
      </ol>
      {/* v1 has no line here, and should not: there was nothing before it to change. */}
      {version.changed && <p className="versions-changed"><span>what changed</span>{version.changed}</p>}
    </nav>
  )
}

// Under the stage, like a player: play and the beats. The motion toggle lives up in the header —
// it is a setting for the whole page, not a control for the story.
function Transport() {
  const ctl = useBeats()
  if (!ctl) return null
  return (
    <div className="transport">
      {ctl?.play && <button type="button" className="play" onClick={ctl.play} disabled={ctl.playing}>{ctl.playing ? 'playing…' : '▶ play'}</button>}
      {ctl && (
        <div className="beats" role="group" aria-label="story beats">
          {ctl.beats.map((b, i) => (
            <button key={b} type="button" aria-current={i === ctl.index} onClick={() => ctl.go(i)}>{i + 1} {b}</button>
          ))}
        </div>
      )}
      {ctl?.hint && <span className="beats-hint">{ctl.hint}</span>}
    </div>
  )
}

function FrameInner({ meta, version, versions, children }: FrameProps) {
  const [params] = useSearchParams()
  const record = params.has('record')
  const { reduced, toggle } = useReducedMotion()

  // The bar settles once the page has moved. A passive scroll listener rather than a sentinel: it is
  // four lines, it cannot be defeated by layout, and one boolean per frame costs nothing.
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const on = () => setStuck(window.scrollY > 8)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <div className={record ? 'frame frame--record' : 'frame'}>
      {!record && (
        <header className="frame-bar" data-stuck={stuck}>
          {/* the wordmark keeps its period here, still and pink; the episode's name is on the stage
              itself, so repeating it in the bar was the same words twice in 40px */}
          <Link to="/" className="back">t for taste<i className="mark-dot" aria-hidden /></Link>
          <button type="button" className="rm-toggle" aria-pressed={reduced} onClick={toggle}>motion {reduced ? 'off' : 'on'}</button>
        </header>
      )}
      <Stage record={record} size={version.stage} fluidMin={version.fluidMin} height={version.height}>
        <Suspense fallback={null}>{children}</Suspense>
      </Stage>
      {!record && <Transport />}
      {!record && <Versions meta={meta} version={version} versions={versions} />}
      {!record && <Caption version={version} />}
      {!record && <Footer />}
    </div>
  )
}
