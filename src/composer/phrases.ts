// The things we say to it while building. One list, used in two places: `npm run check:rules` asserts
// each one still matches what it should, and the browser harness fires the same lines into the real
// recogniser path (`t4t.say(3)`). When the matcher changes, both move together or the check fails.
//
// Grown from the first build's scripts — "when a page", "summ", and the punchline "curate it to my
// taste", the one thing it cannot do being the thing the series is named after.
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
  { say: 'when a page is saved', want: 'page-saved' },
  { say: 'when someone posts in growers', want: 'slack-post' },
  { say: 'every weekday at 9am', want: 'weekday-9' },
  { say: 'summarize it for growers', want: 'summarize', note: 'extra words it does not know; the ones it does are enough' },
  { say: 'translate it', want: 'translate' },
  { say: 'post it to slack', want: 'post-slack', note: 'word order differs from the label' },
  { say: 'send an email to marike', want: 'email' },
  { say: 'add it to a lotion page', want: 'add-page' },
  { say: 'only if it mentions pricing', want: 'mentions' },

  // Half the name is enough, one word is not: the two sides of the rule.
  { say: 'email the team', want: 'email', note: 'one of two words — exactly at the threshold' },
  { say: 'page me', want: null, note: 'one word of four — below it, so nothing is offered' },

  // The punchline, and the things that should stay silent.
  { say: 'curate it to my taste', want: null, note: 'the series name: the one thing it cannot do' },
  { say: 'jhnkjnlklknk', want: null, note: 'not words either, so it cannot even become a request' },
  { say: '', want: null, note: 'silence offers nothing, rather than everything' },
]

// The run the demo plays and a recording follows: two steps it can do, then one it cannot.
export const RUN = ['when a page is saved', 'summarize it for growers', 'curate it to my taste'] as const
