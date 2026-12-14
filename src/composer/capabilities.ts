// The chips are drawn from what is actually connected, so what is not offered is information.
// 'yours' is a phrase the user typed that nothing connected can do. It is a request, not a
// capability, and it never pretends otherwise.
// `heard` is a request made by voice in a build that does not transcribe: it holds no words and says so.
// Where a capability comes from. The list used to be flat, which hid the one thing it was best
// placed to show: these nine things reach into four different systems, plus two the grip does itself.
// Grouped by source, the list reads as "what this is connected to here" rather than as the features
// of one app. Authored like everything else in this file: nothing is scanned or detected, so the
// screen says "connected", never "found".
export type Source = 'sheet' | 'channel' | 'mail' | 'calendar' | 'builtin'
// Display order. `yours` is last and only appears once you have asked for something nothing can do.
export const SOURCES: { id: Source | 'yours'; label: string }[] = [
  { id: 'sheet', label: 'your sheet' },
  { id: 'channel', label: 'your team channel' },
  { id: 'mail', label: 'your mail' },
  { id: 'calendar', label: 'your calendar' },
  { id: 'builtin', label: 'built in' }, // no connection needed: the grip does these itself
  { id: 'yours', label: 'yours' },
]

export interface Capability {
  id: string
  label: string
  kind: 'when' | 'then' | 'only' | 'yours' | 'heard'
  /** Where it comes from. Absent on a request of yours, which comes from nowhere yet. */
  source?: Source
  /** The words this thing answers to. Authored, never inferred — the system declares its own
   *  vocabulary instead of guessing at yours, and you can read the whole of it. */
  says?: string[]
}
export const heard = (n: number): Capability => ({ id: `heard-${n}`, label: 'your request', kind: 'heard' })

export const CAPABILITIES: Capability[] = [
  { id: 'price-moved', label: 'When a price changes in the sheet', kind: 'when', source: 'sheet',
    says: ['price', 'prices', 'changes', 'changed', 'moves', 'moved', 'sheet', 'spreadsheet'] },
  { id: 'team-post', label: 'When someone posts in the team channel', kind: 'when', source: 'channel',
    says: ['posts', 'posted', 'someone', 'message', 'mentions'] },
  { id: 'weekday-9', label: 'Every weekday at 9am', kind: 'when', source: 'calendar',
    says: ['every', 'weekday', 'weekdays', 'morning', 'mornings', '9am', 'nine', 'daily'] },
  { id: 'summarize', label: 'Summarize what changed', kind: 'then', source: 'builtin',
    says: ['summarize', 'summarise', 'summary', 'recap', 'what changed'] },
  { id: 'translate', label: 'Translate it', kind: 'then', source: 'builtin',
    says: ['translate', 'translation', 'translated'] },
  { id: 'tell-team', label: 'Post to the team channel', kind: 'then', source: 'channel',
    says: ['post', 'tell', 'notify', 'share', 'announce', 'team', 'channel', 'slack'] },
  { id: 'email', label: 'Send an email', kind: 'then', source: 'mail',
    says: ['email', 'mail', 'inbox'] },
  { id: 'add-row', label: 'Add a row to the sheet', kind: 'then', source: 'sheet',
    says: ['add', 'row', 'record', 'log', 'sheet', 'spreadsheet'] },
  { id: 'over-ten', label: 'Only if it moves more than ten percent', kind: 'only', source: 'sheet',
    says: ['more than', 'percent', 'ten percent', 'threshold', 'big move'] },
]

// Substring, not fuzzy. Fuzzy is unpredictable on camera.
export const match = (q: string, extra: Capability[] = []) => {
  const all = [...CAPABILITIES, ...extra]
  const t = q.trim().toLowerCase()
  if (!t) return all
  return all.filter(c => c.label.toLowerCase().includes(t))
}

// The scripted run, for recording and for the transport's play button.
// The last line is the punchline: the one thing it cannot do is the thing the series is named after.
export const SCRIPT = [
  { type: 'when a price', pick: 'price-moved' },
  { type: 'summ', pick: 'summarize' },
  { type: 'curate it to my taste', pick: null },
] as const

// Whitespace is normalised first, so "curate  it" and "curate it" are one request, not two labels for one id.
export const asYours = (raw: string): Capability => {
  const label = raw.trim().replace(/\s+/g, ' ')
  return { id: 'yours-' + label.toLowerCase().replace(/\W+/g, '-'), label, kind: 'yours' }
}

// Kept for reference, unused: filtering the row by sequence rules made it unstable and unreadable.
// Absence in the row means "not connected". Sequence is the canvas's job, because it can show
// structure rather than only remove things.

// A request has to look like words before it becomes a pill, or the pill means nothing. The check is
// small on purpose and explainable in one sentence: real words have vowels, and a keyboard mash does not.
// Tags (#growers), handles (@marike) and numbers pass on their own.
export const looksLikeWords = (raw: string) => {
  const words = raw.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return false
  const ok = (w: string) => /^[#@]\w+$/.test(w) || /^\d+([.:]\d+)?%?$/.test(w) || (/[aeiouy]/i.test(w) && !/[bcdfghjklmnpqrstvwxz]{5,}/i.test(w))
  return words.every(ok) && words.join('').replace(/[^a-z]/gi, '').length >= 3
}

// Typing and speaking need different matching. Typing gives fragments, so a substring on the label is
// right. Speaking gives whole sentences — "when a price changes, tell the team" — and a substring
// finds nothing in that.
//
// The rule, with no arithmetic in it: **you said one of its words, and the more of them you said, the
// higher it sits.** The words are authored per capability, so the vocabulary is a decision someone
// made and can show you, not a threshold nobody can predict.
//
// The scoring version this replaced counted any word equally and asked for half the label. It gave
// confident wrong answers — "send it to the team channel" offered Send an email, because "send" was
// half of a two-word name, and "only if it moves ten percent" offered a pricing filter because
// "only" and "if" did the matching.
//
// Known and deliberately unhandled: negation. "Don't post to slack" still offers posting to Slack.
// Nothing runs from this list, you pick from it, so a wrong offer costs a glance.
const said = (text: string, word: string) =>
  new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)

export const matchSpoken = (heard: string, extra: Capability[] = []): Capability[] => {
  const t = heard.trim()
  if (!t) return []
  return [...CAPABILITIES, ...extra]
    .map(c => ({ c, hits: (c.says ?? [c.label]).filter(w => said(t, w)).length }))
    .filter(m => m.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .map(m => m.c)
}
