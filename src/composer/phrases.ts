// The things we say to it while building. One list, used in two places: `npm run check:rules` asserts
// each one still matches what it should, and the browser harness fires the same lines into the real
// recogniser path (`t4t.say(3)`). When the matcher changes, both move together or the check fails.
//
// Grown from the first build's scripts, and the punchline "curate it to my taste": the one thing it
// cannot do being the thing the series is named after.
//
// `want` is the capability id it should offer first, or null for the ones nothing connected can do.
// Test data only: nothing in `src/episodes` imports this, so it never reaches the bundle.

export interface Phrase {
  say: string
  want: string | null
  note?: string
}

export const PHRASES: Phrase[] = [
  // One per capability, said the way a person says it rather than the way the label reads.
  { say: 'when a price changes in the sheet', want: 'price-moved' },
  { say: 'when someone posts in the team channel', want: 'team-post' },
  { say: 'every weekday at nine', want: 'weekday-9', note: 'spoken "nine", written "9am"' },
  { say: 'summarize what changed', want: 'summarize' },
  { say: 'translate it', want: 'translate' },
  { say: 'tell the team', want: 'tell-team', note: 'the word people use, not the word on the label' },
  { say: 'let the team know', want: 'tell-team' },
  { say: 'send an email', want: 'email' },
  { say: 'add a row to the sheet', want: 'add-row' },
  { say: 'only if it moves more than ten percent', want: 'over-ten' },

  // The ones the old scoring rule got confidently wrong.
  { say: 'send it to the team channel', want: 'tell-team', note: 'used to offer Send an email' },

  // The punchline, and the things that should stay silent.
  { say: 'curate it to my taste', want: null, note: 'the series name: the one thing it cannot do' },
  { say: 'jhnkjnlklknk', want: null, note: 'not words either, so it cannot even become a request' },
  { say: '', want: null, note: 'silence offers nothing, rather than everything' },
]

// The run the demo plays and a recording follows: two steps it can do, then one it cannot.
// Each line names what it should offer first, and `npm run check:rules` holds it to that. The lines
// used to be bare strings from the first build's world ("when a page is saved"), and when the
// capability words changed nothing noticed that the run now opened on a miss.
export const RUN: Phrase[] = [
  { say: 'when a price changes in the sheet', want: 'price-moved' },
  { say: 'summarize what changed', want: 'summarize' },
  { say: 'curate it to my taste', want: null },
]
