import type { EpisodeMeta } from '../types'

// t no. 1 — one problem, two builds so far. Until 2026-11-08 these were two episodes, which made v1
// the strictly worse copy of v2 and gave the index a dead link. They sit together now, and flipping
// between them is the point: v1 promises it never writes down what you say, v2 breaks that promise
// on purpose and pays for it with a standing disclosure. That decision is only visible side by side.

export const meta: EpisodeMeta = {
  number: 1,
  slug: 'listen-grip',
  title: 'The Listen Grip', // her name for it (2026-09-08, definite article 2026-09-10)
  blurb: 'A shape around starting a conversation.',
  embeddable: true,
  versions: [
    {
      v: 1,
      title: 'Live Session',
      material: 'an LED meter on a grip',
      library: 'motion',
      // ELI5 pass (Lindsay, 2026-09-06): nothing a person outside the tool must look up. One sentence each.
      // Lindsay's edit, 2026-09-09. Four fixes: the answers named as they appear on screen, "I" → "It"
      // (the tool never speaks in the first person), and the last line made grammatical.
      caption: {
        is: 'A voice button that smiles and dances when you talk.',
        does: 'Press the grip and it listens through your mic, nothing else. The dots unroll into a sound meter, and only your voice moves it. Press again and it asks: go on, keep it, or close.',
        why: 'A thing you press, that answers only you when you need it. It can be put away and brought back.',
        // Used to point at "t no. 2, The Short List" as a separate episode. It is v2 of this one now,
        // which is a better sentence anyway: the next version is a click away, not a different page.
        not: "It doesn't write down what you say. v2 does, and says where the words go. This one is only the press, and the listening.",
      },
      // Six colours, one job each. The three that mean something are the ones a viewer has to learn.
      // Every colour the episode uses, and the one job each has. Restraint is not a short list — it is
      // that nothing here does two things. Three of the nine carry state; the rest are the material.
      // Grouped the way Lindsay laid them out: what a colour is for comes before what it is.
      palette: [
        { group: 'States', items: [
          { hex: '#ff6a1f', job: 'you are doing something', use: 'typing, asking, listening — the live edge' },
          { hex: '#1b998b', job: 'the system is alive', use: 'status dot at rest, the name, standing by' },
          { hex: '#ff9b71', job: 'trouble', use: 'refused, unsupported, lost' },
        ] },
        { group: 'Copy', items: [
          { hex: '#98978f', job: 'quiet words', use: 'helper copy, idle status, the request pill' },
          { hex: '#eaefd3', job: 'words', use: 'anything you typed or the tool said' },
        ] },
        { group: 'Surface', items: [
          { hex: '#241f27', job: 'the ground', use: 'the canvas everything sits on' },
          { hex: '#352c3c', job: 'the field', use: 'the composer and the grip plate' },
          { hex: '#3f3547', job: 'edges', use: 'the bar rule, the grip edge, the dot grid' },
          { hex: '#4f4459', job: 'edges, one step up', use: 'borders that must be seen: answers, tags' },
        ] },
      ],
      values: [],
      status: 'live',
      published: '2026-09-10',
      // Square: the story is one grip and one field, and a tall frame was empty canvas on every device.
      stage: { w: 1080, h: 1080 },
      fluidMin: 0, // one grip and one field lay themselves out at any width; scaling would shrink the tap target
      height: 460, // a grip and a field: the canvas below them is texture, not a room to fill
    },
    {
      v: 2,
      title: 'The Short List', // working name — one line to change here and the whole site follows
      material: 'a list of likely matches',
      library: 'motion',
      changed: 'It writes down what you say now, and shows you only the things it can really do about it.',
      // ELI5, same rule as v1: nothing a person outside the tool has to look up.
      caption: {
        is: 'You say what you want, and it offers back only the things it can really do.',
        does: 'Press the grip and talk. Your words appear as you say them, and the list underneath narrows to what matches. Pick one and it becomes a step. Ask for something it cannot do and it keeps the request, marked as yours, instead of pretending. Make the rule and your steps become one sentence on the page, switched off.',
        why: 'A system that guesses confidently is worse than one that shows its short list. You can see the whole of what it can reach, so what is missing is information too.',
        not: 'This one does write down what you say, unlike v1, and the field says where those words go. Nothing is saved anywhere yet, and nothing runs. Where a step gets sent, and who it reaches, is the next build.',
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
      status: 'draft',
      // The list needs room under the field, so this one is taller than the voice slice. 650, up from
      // 560, since the list is grouped by source: five short rows measure 272px where the flat wrap
      // was 164, and the tallest state (listening, with steps above the field) measured 644. On a
      // window too short for it the stage scrolls; nothing is cut off.
      stage: { w: 1080, h: 1080 },
      fluidMin: 0,
      height: 650,
    },
  ],
}
