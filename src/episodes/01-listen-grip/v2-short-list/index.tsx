import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useReducedMotion } from '../../../chassis/use-reduced-motion'
import { SOURCES, asYours, looksLikeWords, match, matchSpoken, type Capability } from '../../../composer/capabilities'
import { Gripper, type GripperHandle } from '../../../composer/Gripper'
import { useMic } from '../../../composer/use-mic'
import { useSpeech } from '../../../composer/use-speech'
import { EASE } from '../../../composer/motion'
import '../../../composer/composer.css'
import './short-list.css'

const MAX_LINES = 5

// What you walk away with. Steps used to stack up and then the only things you could do were stop,
// close, or keep going — every exit and no destination, which made the whole composer read as
// decoration. One press turns them into this: a sentence, on the page, switched off.
interface Rule { id: string; steps: Capability[] }

// Their words in their order, joined the way a person would say them. The labels are already written
// as sentence fragments, so the only work is the capital and the commas. We do not reorder: putting
// the condition last because it reads better would be the machine editing what you said.
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const sentence = (steps: Capability[]) => {
  // The first word is capitalised rather than merely left alone: a request you typed arrives in
  // whatever case you typed it, and a rule that opens in lower case reads like a fragment.
  const parts = steps.map((c, i) => (i === 0 ? upper(c.label) : lower(c.label)))
  if (parts.length < 2) return `${parts[0]}.`
  // Two parts is a trigger and a thing to do, and it takes no conjunction: "Every weekday at 9am,
  // and send an email" is not a sentence. Three or more get the serial "and" before the last.
  if (parts.length === 2) return `${parts[0]}, ${parts[1]}.`
  return `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}.`
}

// T no. 1 listened and threw the sound away. This one asks the browser for the words, which is a
// different promise to the person speaking, so the field states where the audio goes for as long as
// it is going there. The disclosure is not a one-time notice: it is on screen the whole time.

export default function ShortList() {
  const { reduced } = useReducedMotion()
  const [open, setOpen] = useState(false) // the grip opens the composer; nothing else does
  const [tokens, setTokens] = useState<Capability[]>([])
  const [learned, setLearned] = useState<Capability[]>([]) // phrases committed as requests, offered back as hers
  const [rules, setRules] = useState<Rule[]>([])
  const [query, setQuery] = useState('') // only used when the keyboard is the fallback
  const [note, setNote] = useState<string | null>(null)
  const [leaving, setLeaving] = useState(false)
  const [focused, setFocused] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)
  const grip = useRef<GripperHandle>(null)
  const gripButton = useRef<HTMLButtonElement>(null)

  // Two hooks, two jobs: the mic moves the meter, the recogniser brings the words. They are separate
  // because they fail separately — a browser can hear you and still have no way to transcribe.
  const mic = useMic(levels => grip.current?.setLevels(levels))
  const speech = useSpeech()
  const listening = mic.state === 'on' || mic.state === 'pending'

  // They fail separately, but they stop together. If the words are refused the meter would go on
  // holding the microphone under a sign that says there is none; if the microphone is refused or
  // drops, the recogniser would go on sending audio out. `listening` and `speech.state` are in the
  // deps so that a retry which fails the same way is caught again.
  const { stop: stopMic } = mic
  const { stop: stopSpeech } = speech
  const speechFailed = speech.state === 'denied' || speech.state === 'error'
  const micFailed = mic.state === 'denied' || mic.state === 'lost' || mic.state === 'unsupported'
  useEffect(() => { if (speechFailed && listening) stopMic() }, [speechFailed, listening, stopMic])
  useEffect(() => { if (micFailed && speech.state === 'on') stopSpeech() }, [micFailed, speech.state, stopSpeech])

  const shut = useCallback(() => {
    mic.stop(); mic.dismiss(); speech.stop(); speech.clear(); speech.dismiss()
    setOpen(false); setTokens([]); setQuery(''); setNote(null); setLeaving(false)
    gripButton.current?.focus() // focus goes back to the handle, not off the page
  }, [mic, speech])

  // Closing is the one move that throws something away, so it asks first when there is something.
  // It is not on the grip: the grip only ever listens, and a control that sometimes destroys your
  // work is not the same control as the one you tap to think.
  const leave = useCallback(() => {
    if (leaving) { shut(); return } // asked once already: the second press is the answer
    if (tokens.length || query.trim() || speech.heard) { mic.stop(); speech.stop(); setLeaving(true); return }
    shut()
  }, [leaving, mic, speech, tokens.length, query, shut])

  // Cancelling the question puts you back exactly where you were — stopped, with your steps. It does
  // not start listening again, because starting is the grip's job and nothing else's.
  const keepGoing = useCallback(() => setLeaving(false), [])

  // The grip has one meaning and keeps it: listening on, listening off, as many times as you like.
  // Pausing in the middle of building is thinking, not leaving, so it asks nothing. The first press
  // opens the composer already listening — the mic starts inside the click, which is what iOS needs.
  // With no recogniser in this browser there is nothing to listen for, so it opens to the keyboard
  // instead of miming a feature that is not there.
  const press = useCallback(() => {
    if (!open) {
      setOpen(true)
      if (speech.supported) { void mic.start(); speech.start() }
      else setTimeout(() => field.current?.focus(), 0)
      return
    }
    if (leaving) return // the question owns the screen; answer it with its own words
    if (listening) { mic.stop(); speech.stop(); return }
    if (speech.supported) { mic.dismiss(); speech.dismiss(); void mic.start(); speech.start() }
    else field.current?.focus()
  }, [open, leaving, listening, mic, speech])

  type Phase = 'closed' | 'rest' | 'typing' | 'pending' | 'listening' | 'stopped' | 'denied' | 'unsupported' | 'error' | 'leaving'
  const phase: Phase = !open ? 'closed'
    : leaving ? 'leaving'
    : !speech.supported ? 'unsupported'
    : speech.state === 'denied' || mic.state === 'denied' ? 'denied'
    : speech.state === 'error' || mic.state === 'lost' ? 'error'
    : mic.state === 'pending' ? 'pending'
    : mic.state === 'on' ? 'listening'
    : mic.state === 'stopped' || mic.state === 'cancelled' ? 'stopped'
    : focused ? 'typing' : 'rest'

  // The keyboard is the fallback, never a second way in: it appears only when the voice cannot work.
  const typeMode = phase === 'unsupported' || phase === 'denied' || phase === 'error' || phase === 'typing' || phase === 'rest'
  useEffect(() => { if (typeMode && open) field.current?.focus() }, [typeMode, open])

  // What the matching reads. Speaking gives sentences and typing gives fragments, so each gets the
  // matcher built for it. Interim words count: the list narrowing while you are still talking is the
  // whole of what this episode has to show.
  const said = typeMode ? query : speech.heard
  const taken = useMemo(() => new Set(tokens.map(t => t.id)), [tokens])
  // Before you have said anything the row holds everything connected, because the whole promise is
  // that you can see what it can reach. Narrowing is what speaking does to that list; an empty row
  // at rest would say the opposite of the caption.
  const found = useMemo(() => {
    if (typeMode) return match(query, learned)
    return speech.heard.trim() ? matchSpoken(speech.heard, learned) : match('', learned)
  }, [typeMode, query, speech.heard, learned])
  // Taken chips stay in the row, dimmed and disabled. They used to be filtered out, which gave
  // absence two meanings — "you already took it" and "nothing connected does that". It means one.
  const offer = found
  // The same list, said by where each thing comes from. Flat, it read as the features of one app;
  // grouped, it reads as what this is connected to here. A request of yours has no source, so it
  // gets its own group, last. Order inside a group follows the match, best first.
  const groups = useMemo(
    () => SOURCES.map(s => ({ ...s, items: offer.filter(c => (c.source ?? 'yours') === s.id) })).filter(g => g.items.length),
    [offer],
  )
  const top = useMemo(() => found.find(c => !taken.has(c.id)), [found, taken])
  // Nothing matched, and you have said enough for that to mean something rather than just be early.
  const nothing = said.trim().length > 2 && !top

  const take = useCallback((c: Capability) => {
    setTokens(t => [...t, c])
    setQuery(''); setNote(null)
    speech.clear() // the next phrase starts from nothing, so the list is about what you say next
    if (typeMode) field.current?.focus()
  }, [speech, typeMode])

  // Asking for something nothing can do commits it anyway, as yours: outlined, never filled, so a
  // workflow shows at a glance which of its steps are real and which are still requests.
  const askAnyway = useCallback(() => {
    const label = said.trim(); if (!label) return
    if (!looksLikeWords(label)) { setNote('Not sure what that means. Try words, like: summarize it for #growers'); return }
    const c = asYours(label)
    setLearned(l => (l.some(x => x.id === c.id) ? l : [...l, c]))
    take(c)
  }, [said, take])

  const drop = useCallback((i: number) => setTokens(t => t.filter((_, n) => n !== i)), [])

  // The one move that is not an exit. It makes something and then gets out of the way: the composer
  // closes, because you came here to build a rule and you have one. Nothing is armed — turning it on
  // is the lever, and that is the next build, so the card says so in its own words rather than
  // offering a switch that would lie.
  const makeRule = useCallback(() => {
    if (!tokens.length) return
    setRules(rs => [...rs, { id: `r${rs.length + 1}-${tokens.map(t => t.id).join('-')}`, steps: tokens }])
    shut()
  }, [tokens, shut])

  // Growth: the box follows the text, never eased — an eased height makes typing feel laggy.
  const lineH = useRef(0)
  useEffect(() => {
    const el = field.current; if (!el) return
    if (!lineH.current) lineH.current = parseFloat(getComputedStyle(el).lineHeight) || 34
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, lineH.current * MAX_LINES)}px`
  }, [query, tokens])

  const status = ({ closed: 'idle', rest: 'drafting', typing: 'drafting', pending: 'asking', listening: 'listening',
    stopped: 'stopped', denied: 'no microphone', unsupported: 'no speech here', error: 'trouble', leaving: 'stopped' } as const)[phase]
  const tone = ({ closed: 'muted', rest: 'ink', typing: 'ink', pending: 'active', listening: 'live',
    stopped: 'muted', denied: 'hot', unsupported: 'hot', error: 'hot', leaving: 'muted' } as const)[phase]

  const line = phase === 'leaving' ? 'You have something here. Keep going, or close?'
    : phase === 'pending' ? 'The browser is asking for the microphone.'
    : phase === 'listening' ? (speech.heard ? '' : 'Listening. Say what it should do.')
    : phase === 'stopped' ? (speech.heard ? '' : 'Stopped listening.')
    : phase === 'denied' ? 'Microphone not allowed. Type instead.'
    : phase === 'unsupported' ? 'This browser cannot turn speech into text. Type instead.'
    : phase === 'error' ? 'The words stopped arriving. Press the grip to try again, or type.'
    : tokens.length ? 'and then…' : 'Describe your workflow'

  const gripLabel = !open ? 'open the composer and listen' : listening ? 'stop listening' : 'listen again'
  const gripMode = phase === 'listening' ? 'listening' : phase === 'pending' ? 'pending' : phase === 'typing' ? 'typing' : open ? 'open' : 'rest'
  const edge = phase === 'denied' || phase === 'unsupported' || phase === 'error' ? ' field--denied'
    : phase === 'typing' || phase === 'pending' || phase === 'listening' ? ' field--on' : ''
  const spring = reduced ? { duration: 0 } : { type: 'spring' as const, stiffness: 520, damping: 34, mass: 0.7 }

  return (
    <div className="session session--flow" data-grows
      onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); if (listening) { mic.stop(); speech.stop() } else if (open) leave() } }}>
      <header className="bar">
        <span className="brand">
          <span className="agent">The Short List</span>
          <span className="tagline">Say it, and see what it can actually do.</span>
        </span>
        <span className="scope">
          <span className="status" data-tone={tone} aria-live="polite">{status}</span>
        </span>
      </header>

      <div className="work">
        <button type="button" className="grip" ref={gripButton} aria-expanded={open} aria-label={gripLabel}
          onMouseDown={e => e.preventDefault()} onClick={press}>
          <Gripper ref={grip} mode={gripMode} denied={phase === 'denied' || phase === 'unsupported' || phase === 'error'} />
        </button>

        <div className="work-col">
          {open && (
            <div className="composer">
              {/* What you have made so far, in both modes and from the first step. Voice used to show
                  nothing here until the second pick, so a step you had just chosen simply vanished.
                  Each one is removable: a step you cannot take back is a trapdoor. */}
              {!!tokens.length && (
                <div className="steps">
                  <AnimatePresence initial={false}>
                    {tokens.map((t, i) => (
                      <motion.span key={t.id} layout={!reduced} className="step" transition={spring} exit={{ opacity: 0, scale: 0.92 }}>
                        {i > 0 && <span className="step-arrow" aria-hidden>→</span>}
                        <button type="button" className={`token token--${t.kind}`} aria-label={`remove ${t.label}`}
                          onMouseDown={e => e.preventDefault()} onClick={() => drop(i)}>{t.label}</button>
                      </motion.span>
                    ))}
                  </AnimatePresence>
                  {tokens.some(t => t.kind === 'yours') && <span className="built-warn">one step is not connected yet</span>}
                  {/* At the end of the steps it is made from, not at the foot of the composer. Down there the
                      grouped list pushed it below the fold as soon as there was anything to make, which hid
                      the one control that is not an exit. Here it is beside its object and always in view. */}
                  <button type="button" className="make-go" onMouseDown={e => e.preventDefault()} onClick={makeRule}>Make the rule</button>
                </div>
              )}

              <div className={`field${edge}`}>
                {typeMode ? (
                  <div className="field-inner">
                    <span className="sr-only" role="status" aria-live="polite">{line}</span>
                    <textarea ref={field} className="input" rows={1} value={query} placeholder={line}
                      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                      onChange={e => { setQuery(e.target.value); setNote(null) }}
                      onKeyDown={e => {
                        if (e.key === 'Backspace' && !query && tokens.length) setTokens(t => t.slice(0, -1))
                        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (top) take(top); else askAnyway() }
                      }} />
                  </div>
                ) : (
                  <>
                    {/* What it has committed to reads as words; what it is still deciding stays faint, so you
                        can watch it change its mind without the page shifting when it settles. */}
                    <p className="input voice-line" role="status" aria-live="polite">
                      {speech.final && <span className="heard-final">{speech.final}</span>}
                      {speech.interim && <span className="heard-interim">{speech.final ? ' ' : ''}{speech.interim}</span>}
                      {!speech.heard && line}
                    </p>
                  </>
                )}

                {phase === 'leaving' ? (
                  <span className="answers">
                    <button type="button" className="answer answer--keep" onMouseDown={e => e.preventDefault()} onClick={keepGoing}>keep going</button>
                    <button type="button" className="answer" onMouseDown={e => e.preventDefault()} onClick={shut}>close</button>
                  </span>
                ) : open && !listening && phase !== 'pending' ? (
                  // Only in the pause. Nothing competes with your own words while you are still saying them,
                  // and leaving is a thing that occurs to you between thoughts, not mid-sentence.
                  // `listen` is the same press as the grip, put where you are already looking. It is a word
                  // rather than a mic glyph on purpose: the grip's meter already says "listening" far louder
                  // than an icon could, and a second one here would only compete with it — which is what the
                  // ear was doing, shaped like a button and answering nothing.
                  <span className="answers">
                    {speech.supported && (
                      <button type="button" className="answer answer--listen" onMouseDown={e => e.preventDefault()} onClick={press}>listen</button>
                    )}
                    <button type="button" className="answer" onMouseDown={e => e.preventDefault()} onClick={leave}>close</button>
                  </span>
                ) : null}
              </div>

              {/* The promise T no. 1 made was that nothing was written down. This one writes it down, so it
                  says where the words go, for as long as they are going there. */}
              {(phase === 'listening' || phase === 'pending') && (
                <p className="note note--where">{speech.service} turns what you say into text. The audio leaves this machine.</p>
              )}
              {note && <p className="note">{note}</p>}

              {!!offer.length && (
                <>
                  {/* "Connected", not "found": the list is authored, nothing here scans the machine,
                      and a heading that claimed a search would be the one false line on the screen. */}
                  <p className="offer-head">{said.trim() ? 'Do you mean these?' : 'Connected here'}</p>
                  <div className="sources">
                    {groups.map(g => (
                      <div key={g.id} className="source" role="group" aria-label={g.label}>
                        <span className="source-name" aria-hidden>{g.label}</span>
                        <div className="chips">
                          <AnimatePresence mode="popLayout" initial={false}>
                            {g.items.map((c, i) => (
                              <motion.button key={c.id} type="button" layout={!reduced}
                                className={`chip chip--${c.kind}${taken.has(c.id) ? ' chip--taken' : ''}${c.id === top?.id && said.trim() ? ' chip--top' : ''}`}
                                disabled={taken.has(c.id)}
                                // The dimming of a taken chip is animated here, not left to .chip--taken: motion
                                // writes opacity inline, and inline beat the class, so a step you had already
                                // taken sat at full strength looking pressable while being disabled.
                                initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: taken.has(c.id) ? 0.38 : 1, y: 0 }}
                                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, transition: { duration: 0.1, ease: [0.32, 0, 0.67, 0] } }}
                                transition={reduced ? { duration: 0 } : { duration: 0.18, delay: i * 0.012, ease: EASE }}
                                onClick={() => take(c)}>{c.label}</motion.button>
                            ))}
                          </AnimatePresence>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {nothing && (
                <motion.div className="empty" initial={reduced ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22, ease: EASE }}>
                  <span>No match. Nothing connected does that yet.</span>
                  <button type="button" className="chip chip--offer" onMouseDown={e => e.preventDefault()} onClick={askAnyway}>Ask for it anyway</button>
                </motion.div>
              )}
            </div>
          )}

          {/* What you made. Switched off, and saying so — nothing here runs, and a toggle that
              implied otherwise would be the exact dishonesty this episode is about. Turning one on
              is the lever, which is the next build. */}
          {!!rules.length && (
            <section className="rules" aria-label="rules you have made">
              <h2 className="rules-head">Your rules</h2>
              <AnimatePresence initial={false}>
                {rules.map(r => {
                  const gap = r.steps.find(st => st.kind === 'yours')
                  return (
                    <motion.article key={r.id} className="rule" layout={!reduced} transition={spring}
                      initial={reduced ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                      <p className="rule-says">{sentence(r.steps)}</p>
                      <p className="rule-state">
                        <span className="rule-off">off</span>
                        {gap
                          ? <span className="rule-gap">“{gap.label}” is not connected yet</span>
                          : <span>nothing is running yet</span>}
                      </p>
                    </motion.article>
                  )
                })}
              </AnimatePresence>
            </section>
          )}

        </div>
      </div>
    </div>
  )
}
