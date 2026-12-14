// A microphone and a recogniser you can drive by hand, for building the voice episodes without
// talking to the screen — and for the agent's browser, which cannot be granted a microphone at all.
//
// It replaces two browser APIs for this page load only: `getUserMedia` returns a real MediaStream
// carrying a synthesised voice-ish signal, so the meter runs its actual code on actual samples, and
// `SpeechRecognition` becomes something you feed words to. Everything downstream — the hooks, the
// phases, the matching — is the shipping code, untouched.
//
// DEV ONLY, twice over: main.tsx imports it behind `import.meta.env.DEV`, which Vite folds to false
// in a production build and drops the whole module. A flag that makes the microphone *appear* to
// work has no business on a site whose entire claim is being honest about the microphone.
//
//   #/01/v2?fake         then, in the console:
//   await t4t.press()    open the composer and start listening
//   t4t.saying('when a') words it is still deciding on
//   t4t.said('when a page is saved')   words it has committed to
//   t4t.pick()           take the chip it would offer first; t4t.pick(2) takes the third on screen
//   await t4t.pickAndLook(0)   take it, then report what the screen says
//   t4t.look()           what is on screen right now
//   t4t.say(3)           speak phrase 3 from the shared list
//   t4t.phrases()        the list, with what each one should match
//   await t4t.demo()     the whole canonical run, hands off

import { PHRASES, RUN } from './phrases'

interface Snapshot {
  status: string | null
  heard: string
  interim: string
  line: string | null
  chips: string[]
  steps: string[]
  where: string | null
  note: string | null
}

declare global {
  interface Window { t4t?: Harness }
}

interface Harness {
  press(): Promise<void>
  saying(text: string): void
  said(text: string): void
  stop(): void
  pick(i?: number): void
  pickAndLook(i?: number): Promise<Snapshot>
  say(i: number): Promise<Snapshot>
  phrases(): { i: number; say: string; wants: string }[]
  ask(): void
  look(): Snapshot
  demo(): Promise<Snapshot>
}

const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms))
const text = (sel: string) => document.querySelector(sel)?.textContent?.trim() ?? null
const all = (sel: string) => [...document.querySelectorAll(sel)].map(e => e.textContent?.trim() ?? '')

// A signal with a shape, not a flat tone: three voice-range partials under a slow tremolo, so the
// meter's bands and its ballistics are exercised rather than pinned.
function voiceStream(): MediaStream {
  const ac = new AudioContext()
  const dest = ac.createMediaStreamDestination()
  const gain = ac.createGain()
  gain.gain.value = 0.25
  for (const f of [180, 420, 1100]) {
    const o = ac.createOscillator()
    o.frequency.value = f
    const g = ac.createGain()
    g.gain.value = f === 180 ? 1 : 0.4
    o.connect(g); g.connect(gain); o.start()
  }
  const lfo = ac.createOscillator(); lfo.frequency.value = 3.5
  const depth = ac.createGain(); depth.gain.value = 0.2
  lfo.connect(depth); depth.connect(gain.gain); lfo.start()
  gain.connect(dest)
  const stream = dest.stream
  // The field names the device it is listening through, and it should not read as a Web Audio class.
  for (const t of stream.getAudioTracks()) {
    Object.defineProperty(t, 'label', { get: () => 'Fake microphone', configurable: true })
  }
  return stream
}

export function installFakeVoice() {
  let rec: {
    onresult: ((e: unknown) => void) | null
    onerror: ((e: unknown) => void) | null
    onend: (() => void) | null
  } | null = null

  // A plain factory rather than a class: `new` on a function that returns an object yields that
  // object, so the instance can publish itself without aliasing `this`.
  const FakeRecognition = function () {
    const r = {
      continuous: false,
      interimResults: false,
      lang: '',
      onresult: null as ((e: unknown) => void) | null,
      onerror: null as ((e: unknown) => void) | null,
      onend: null as (() => void) | null,
      start() { rec = r },
      stop() { if (rec === r) rec = null; r.onend?.() },
      abort() { if (rec === r) rec = null },
    }
    return r
  } as unknown as new () => unknown

  const w = window as unknown as Record<string, unknown>
  w.SpeechRecognition = FakeRecognition
  w.webkitSpeechRecognition = FakeRecognition
  navigator.mediaDevices.getUserMedia = async () => voiceStream()

  // Say so on screen. A page that is faking the microphone has to admit it, or this harness becomes
  // the exact dishonesty the episode is about.
  document.documentElement.dataset.fake = 'microphone'
  const style = document.createElement('style')
  style.textContent = `
    html[data-fake] body::after{content:"faking the microphone";position:fixed;z-index:99;left:0;bottom:0;
      padding:5px 10px;font:700 12px/1 var(--mono);letter-spacing:.06em;color:var(--paper);background:var(--pink)}
    .mouth{position:fixed;z-index:99;right:14px;bottom:14px;width:320px;max-height:70vh;overflow:auto;
      display:flex;flex-direction:column;gap:8px;padding:12px;border:2px solid var(--ink);
      background:var(--paper);font:13px/1.4 var(--mono);color:var(--ink)}
    .mouth h4{margin:0;font-size:12px;letter-spacing:.06em;text-transform:uppercase;opacity:.6}
    .mouth input{font:inherit;padding:7px 9px;border:2px solid var(--ink);background:var(--paper);color:var(--ink)}
    .mouth button{font:inherit;text-align:left;padding:5px 8px;border:1px solid var(--ink);
      background:none;color:var(--ink);cursor:pointer}
    .mouth button:hover{background:var(--ink);color:var(--paper)}
    .mouth .wants{opacity:.5}
    .mouth .row{display:flex;gap:6px}
    .mouth .row button{flex:1;text-align:center}`
  document.head.appendChild(style)

  const emit = (final: string, interim: string) => {
    if (!rec) throw new Error('not listening — call await t4t.press() first')
    const results: unknown[] = []
    if (final) results.push({ 0: { transcript: final }, isFinal: true })
    if (interim) results.push({ 0: { transcript: interim }, isFinal: false })
    rec.onresult?.({ resultIndex: 0, results })
  }

  const look = (): Snapshot => ({
    status: text('.status'),
    heard: text('.heard-final') ?? '',
    interim: text('.heard-interim') ?? '',
    line: text('.voice-line') ?? (document.querySelector('textarea')?.placeholder ?? null),
    chips: all('.chip'),
    steps: all('.steps .token'),
    where: text('.note--where'),
    note: text('.note:not(.note--where)'),
  })

  const harness: Harness = {
    async press() {
      document.querySelector<HTMLButtonElement>('.grip')?.click()
      await wait(700)
    },
    saying: (t: string) => emit('', t),
    said: (t: string) => emit(t, ''),
    stop: () => { rec?.onend?.(); rec = null },
    async pickAndLook(i) { harness.pick(i); await wait(200); return look() },
    // With no number it takes the best match, not the first chip on screen: the list is grouped by
    // source now, so the first one drawn is simply the first in the first group.
    pick(i) {
      const chips = document.querySelectorAll<HTMLButtonElement>('.chip')
      const chosen = i === undefined
        ? document.querySelector<HTMLButtonElement>('.chip--top') ?? [...chips].find(c => !c.disabled)
        : chips[i]
      if (!chosen) throw new Error(`no chip${i === undefined ? '' : ` at ${i}`} — on screen: ${all('.chip').join(' · ') || 'none'}`)
      chosen.click()
    },
    ask: () => document.querySelector<HTMLButtonElement>('.chip--offer')?.click(),
    // The same lines `npm run check:rules` asserts against, fired through the real recogniser path.
    // Async because React has not rendered yet when the words land: a snapshot taken in the same
    // tick reports the screen as it was a moment ago, which is worse than no snapshot at all.
    async say(i) {
      const p = PHRASES[i]
      if (!p) throw new Error(`no phrase ${i} — there are ${PHRASES.length}`)
      emit(p.say, '')
      await wait(120)
      return look()
    },
    phrases: () => PHRASES.map((p, i) => ({ i, say: p.say, wants: p.want ?? 'nothing' })),
    look,
    // Two steps it can do, then one it cannot — the run a recording follows.
    async demo() {
      await harness.press()
      // caught mid-sentence, so the list is seen narrowing — cut on a word, or the half-word matches
      // nothing and the recording flashes "No match" before the sentence has finished
      harness.saying(RUN[0].say.split(' ').slice(0, 3).join(' ')); await wait(400)
      for (const line of RUN) {
        harness.said(line.say); await wait(450)
        if (document.querySelector('.chip--offer')) harness.ask()
        else harness.pick()
        await wait(450)
      }
      return look()
    },
  }

  // A mouth you can use without a console. Typing in it IS speaking: every keystroke arrives as
  // words it is still deciding on, so the list narrows as you go, and Enter commits the sentence the
  // way the recogniser commits one. Say a sample line, or deviate and say your own.
  const mouth = document.createElement('div')
  mouth.className = 'mouth'
  const h = document.createElement('h4'); h.textContent = 'say something'
  const input = document.createElement('input')
  input.placeholder = 'type to speak, Enter to commit'
  input.oninput = () => { try { harness.saying(input.value) } catch { /* not listening yet */ } }
  input.onkeydown = e => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    try { harness.said(input.value); input.value = '' } catch { /* not listening yet */ }
  }
  const row = document.createElement('div'); row.className = 'row'
  for (const [label, fn] of [['press grip', () => void harness.press()], ['demo', () => void harness.demo()]] as const) {
    const b = document.createElement('button'); b.textContent = label; b.onclick = fn; row.appendChild(b)
  }
  mouth.append(h, input, row)
  for (const p of PHRASES) {
    if (!p.say) continue
    const b = document.createElement('button')
    b.innerHTML = `${p.say} <span class="wants">→ ${p.want ?? 'nothing'}</span>`
    b.onclick = () => { try { harness.said(p.say) } catch { void harness.press().then(() => harness.said(p.say)) } }
    mouth.appendChild(b)
  }
  document.body.appendChild(mouth)

  window.t4t = harness
  console.info('[t for taste] fake microphone installed. Use the panel, or t4t.press() · say() · pick() · look() · demo()')
}
