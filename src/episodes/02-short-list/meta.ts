import type { EpisodeMeta } from '../types'

export const meta: EpisodeMeta = {
  number: 2,
  slug: 'short-list',
  title: 'The Short List', // working name — one line to change here and the whole site follows
  blurb: 'What the system heard, and what it can actually do about it.',
  material: 'a list of likely matches',
  library: 'motion',
  // ELI5, same rule as T no. 1: nothing a person outside the tool has to look up.
  caption: {
    is: 'You say what you want, and it offers back only the things it can really do.',
    does: 'Press the grip and talk. Your words appear as you say them, and the list underneath narrows to what matches. Pick one and it becomes a step. Ask for something it cannot do and it keeps the request, marked as yours, instead of pretending.',
    why: 'A system that guesses confidently is worse than one that shows its short list. You can see the whole of what it can reach, so what is missing is information too.',
    not: 'This one does write down what you say, unlike T no. 1, and the field says where those words go. Nothing is saved anywhere yet, and nothing runs. Where a step gets sent, and who it reaches, is the next build.',
  },
  palette: [
    { group: 'States', items: [
      { hex: '#ff6a1f', job: 'you are doing something', use: 'typing, listening — the live edge' },
      { hex: '#1b998b', job: 'the system is alive', use: 'status dot at rest, the name, a match it can do' },
      { hex: '#ff9b71', job: 'trouble', use: 'refused, no speech in this browser' },
    ] },
    { group: 'Copy', items: [
      { hex: '#98978f', job: 'quiet words', use: 'helper copy, the words it is still deciding on' },
      { hex: '#eaefd3', job: 'words', use: 'what you said, once it has committed to it' },
    ] },
    { group: 'Surface', items: [
      { hex: '#241f27', job: 'the ground', use: 'the canvas everything sits on' },
      { hex: '#352c3c', job: 'the field', use: 'the composer and the grip plate' },
      { hex: '#3f3547', job: 'edges', use: 'the bar rule, the grip edge, the dot grid' },
      { hex: '#4f4459', job: 'edges, one step up', use: 'borders that must be seen: chips, tags' },
    ] },
  ],
  values: [],
  embeddable: true,
  status: 'draft',
  // The list needs room under the field, so this one is taller than the voice slice.
  stage: { w: 1080, h: 1080 },
  fluidMin: 0,
  height: 560,
}
