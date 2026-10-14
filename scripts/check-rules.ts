// A quick check of the chip rules without a browser. `npx tsx scripts/check-rules.ts`
import { CAPABILITIES, match, matchSpoken, asYours, looksLikeWords } from '../src/composer/capabilities'
import { PHRASES } from '../src/composer/phrases'

const rows: [string, number, number][] = [
  ['every connected capability is offered', match('').length, CAPABILITIES.length],
  ['match "summ"', match('summ').length, 1],
  ['match "slack"', match('slack').length, 1],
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
console.log('yours:', JSON.stringify(asYours('Curate it to my taste')))
process.exit(bad ? 1 : 0)
