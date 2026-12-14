// A quick check of the chip rules without a browser. `npx tsx scripts/check-rules.ts`
import { CAPABILITIES, SOURCES, match, matchSpoken, asYours, looksLikeWords } from '../src/composer/capabilities'
import { PHRASES, RUN } from '../src/composer/phrases'

const known = new Set(SOURCES.map(s => s.id))

const rows: [string, number, number][] = [
  ['every connected capability is offered', match('').length, CAPABILITIES.length],
  // A capability with no source would silently drop out of the grouped list on screen.
  ['every capability says where it comes from', CAPABILITIES.filter(c => c.source && known.has(c.source)).length, CAPABILITIES.length],
  ['the demo run is two it can do, then one it cannot', RUN.map(p => (p.want ? 'y' : 'n')).join('') === 'yyn' ? 1 : 0, 1],
  ['match "summ"', match('summ').length, 1],
  ['match "team"', match('team').length, 2],
  ['match "curate"', match('curate').length, 0],
  ['words: "jhnkjnlklknk" is not a request', looksLikeWords('jhnkjnlklknk') ? 1 : 0, 0],
  ['words: "summarize it for #growers" is', looksLikeWords('summarize it for #growers') ? 1 : 0, 1],
  ['words: "tell @marike at 9" is', looksLikeWords('tell @marike at 9') ? 1 : 0, 1],
  ['words: "ok" is too short', looksLikeWords('ok') ? 1 : 0, 0],
  ['words: "summarize" alone is', looksLikeWords('summarize') ? 1 : 0, 1],
]
let bad = 0
for (const [name, got, want] of rows) {
  const ok = got === want
  if (!ok) bad++
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${name}: ${got}${ok ? '' : ` (want ${want})`}`)
}

// Spoken matching, against the list the browser harness fires too. Whole sentences, said the way a
// person says them: what matters is which one it puts FIRST, because that is the one Enter takes.
console.log('\nspoken:')
for (const p of PHRASES) {
  const got = matchSpoken(p.say)[0]?.id ?? null
  const ok = got === p.want
  if (!ok) bad++
  const said = JSON.stringify(p.say).padEnd(32)
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${said} → ${got ?? 'nothing'}${ok ? '' : ` (want ${p.want ?? 'nothing'})`}${p.note && ok ? `  — ${p.note}` : ''}`)
}
// The demo run, held to the same standard: a recording must not open on a miss.
console.log('\ndemo run:')
for (const p of RUN) {
  const got = matchSpoken(p.say)[0]?.id ?? null
  const ok = got === p.want
  if (!ok) bad++
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${JSON.stringify(p.say).padEnd(38)} → ${got ?? 'nothing'}${ok ? '' : ` (want ${p.want ?? 'nothing'})`}`)
}
console.log('yours:', JSON.stringify(asYours('Curate it to my taste')))
process.exit(bad ? 1 : 0)
