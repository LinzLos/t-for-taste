import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

// Words, this time. T no. 1 analysed sound and threw it away; this one asks the browser to turn
// speech into text, and that is a different promise, so the episode says out loud where the audio
// goes. The browser does not do this on the machine: it ships the audio to the vendor's servers.
// Chrome's goes to Google. Nothing here can change that, so the field names it instead.

// Chrome's user-agent string contains "Safari", and Edge's contains both, so the order matters.
const vendor = () => {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent
  if (/Edg\//.test(ua)) return 'Microsoft'
  if (/Chrome\//.test(ua)) return 'Google'
  if (/Safari\//.test(ua)) return 'Apple'
  return "the browser's maker"
}

// The slice of the Web Speech API we touch. It is not in lib.dom, and declaring only what we use
// is honest about how little of it this needs.
interface SRAlternative { transcript: string }
interface SRResult { 0: SRAlternative; isFinal: boolean }
interface SREvent extends Event { resultIndex: number; results: { length: number;[i: number]: SRResult } }
interface SRErrorEvent extends Event { error: string }
interface SRecognition {
  continuous: boolean
  interimResults: boolean
  lang: string
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: SREvent) => void) | null
  onerror: ((e: SRErrorEvent) => void) | null
  onend: (() => void) | null
}
type SRCtor = new () => SRecognition

const ctor = (): SRCtor | null => {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

// `unsupported` is Firefox and most in-app browsers, where this API does not exist at all. It is not
// a failure, it is a fact about the browser, and the episode falls back to typing without apology.
export type SpeechState = 'off' | 'on' | 'stopped' | 'denied' | 'unsupported' | 'error'

export function useSpeech() {
  const [state, setState] = useState<SpeechState>('off')
  const [final, setFinal] = useState('') // what it has committed to
  const [interim, setInterim] = useState('') // what it is still deciding — shown faint, never matched on
  const rec = useRef<SRecognition | null>(null)
  const wanted = useRef(false) // did we ask for this to be running? tells a silence timeout from a real stop
  const supported = !!ctor()
  const service = vendor() // the user agent does not change mid-session; no memo earns its keep here

  const release = useCallback(() => {
    const r = rec.current
    rec.current = null
    if (!r) return
    r.onresult = null; r.onerror = null; r.onend = null
    try { r.abort() } catch { /* already gone */ }
  }, [])

  const stop = useCallback(() => {
    wanted.current = false
    release()
    setInterim('')
    setState(s => (s === 'on' ? 'stopped' : s))
  }, [release])

  // Acknowledged: typing or closing puts the field back to plain, the way the mic's does.
  const dismiss = useCallback(() => setState(s => (s === 'stopped' ? 'off' : s)), [])
  const clear = useCallback(() => { setFinal(''); setInterim('') }, [])

  const start = useCallback(() => {
    const C = ctor()
    if (!C) { setState('unsupported'); return false }
    release()
    wanted.current = true
    setFinal(''); setInterim('')
    const r = new C()
    rec.current = r
    r.continuous = true
    r.interimResults = true
    r.lang = 'en-US'
    r.onresult = e => {
      let committed = '', pending = ''
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i]
        if (res.isFinal) committed += res[0].transcript
        else pending += res[0].transcript
      }
      setFinal(committed.trim())
      setInterim(pending.trim())
    }
    r.onerror = e => {
      // Silence is not an error worth a sentence: the engine gives up on a quiet room and we restart.
      if (e.error === 'no-speech' || e.error === 'aborted') return
      wanted.current = false
      setState(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'denied' : 'error')
    }
    // Chrome ends the session on its own after a pause, even with `continuous`. If we still want it,
    // start it again — otherwise a thinking pause would silently end the episode's whole premise.
    r.onend = () => {
      if (!wanted.current || rec.current !== r) return
      try { r.start() } catch { /* already starting */ }
    }
    try { r.start() } catch { setState('error'); return false }
    setState('on')
    return true
  }, [release])

  useEffect(() => stop, [stop])

  // `heard` is everything committed plus whatever is still being decided — the live reading.
  const heard = useMemo(() => [final, interim].filter(Boolean).join(' '), [final, interim])
  return useMemo(
    () => ({ start, stop, dismiss, clear, state, supported, service, final, interim, heard }),
    [start, stop, dismiss, clear, state, supported, service, final, interim, heard],
  )
}
