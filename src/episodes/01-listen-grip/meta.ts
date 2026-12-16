import type { EpisodeMeta } from '../types'

// t no. 1 — one problem, two builds so far. Until 2026-11-08 these were two episodes, which made v1
// the strictly worse copy of v2 and gave the index a dead link. They sit together now, and flipping
// between them is the point: v1 promises it never writes down what you say, v2 breaks that promise
// on purpose and pays for it with a standing disclosure. That decision is only visible side by side.

export const meta: EpisodeMeta = {
  number: 1,
  slug: 'listen-grip',
  title: 'The Listen Grip', // her name for it (2026-09-08, definite article 2026-09-10)
  blurb: 'A mic button that shows you what it can do.',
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
        is: "A mic button with a face.",
        does: "Press it and talk. The dots move with your voice. Press it again to stop.",
        why: "It only listens when you press it, and you can see that it hears you.",
        // Used to point at "t no. 2, The Short List" as a separate episode. It is v2 of this one now,
        // which is a better sentence anyway: the next version is a click away, not a different page.
        not: "It doesn't record you or write down your words. Version 2 turns them into text.",
      },
      // Six colours, one job each. The three that mean something are the ones a viewer has to learn.
      // Every colour the episode uses, and the one job each has. Restraint is not a short list — it is
      // that nothing here does two things. Three of the nine carry state; the rest are the material.
      // Grouped the way Lindsay laid them out: what a colour is for comes before what it is.
      palette: [
        { group: 'States', items: [
          { hex: '#ff6a1f', job: 'in use', use: 'typing, asking, listening' },
          { hex: '#1b998b', job: 'ready', use: 'the status dot and the name' },
          { hex: '#ff9b71', job: 'trouble', use: 'no microphone, or it disconnected' },
        ] },
        { group: 'Copy', items: [
          { hex: '#98978f', job: 'quiet words', use: 'hints and status' },
          { hex: '#eaefd3', job: 'words', use: 'what you type and what it says' },
        ] },
        { group: 'Surface', items: [
          { hex: '#241f27', job: 'background', use: 'behind everything' },
          { hex: '#352c3c', job: 'panels', use: 'the text box and the grip' },
          { hex: '#3f3547', job: 'edges', use: 'lines and the dot grid' },
          { hex: '#4f4459', job: 'brighter edges', use: 'around buttons' },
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
      // ELI5, same rule as v1: nothing a person outside the tool has to look up.
      caption: {
        is: "A way to set up a task by talking.",
        does: "Press the grip and say what you want. The list shrinks to what it can do. Pick your steps, then make a rule.",
        why: "You can see what it can do, so you don't have to guess. If it can't do something, it says so.",
        not: "It's a demo. No real apps are connected, and the rules don't run. Unlike version 1, your voice goes online to become text.",
      },
      palette: [
        { group: 'States', items: [
          { hex: '#ff6a1f', job: 'in use', use: 'typing, listening, the steps you pick' },
          { hex: '#1b998b', job: 'ready', use: 'the status dot, the name, Make the rule' },
          { hex: '#ff9b71', job: 'trouble', use: 'no microphone, or no speech in this browser' },
        ] },
        { group: 'Copy', items: [
          { hex: '#98978f', job: 'quiet words', use: 'hints, and words it is still working out' },
          { hex: '#eaefd3', job: 'words', use: 'what you said' },
        ] },
        { group: 'Surface', items: [
          { hex: '#241f27', job: 'background', use: 'behind everything' },
          { hex: '#352c3c', job: 'panels', use: 'the text box and the grip' },
          { hex: '#3f3547', job: 'edges', use: 'lines and the dot grid' },
          { hex: '#4f4459', job: 'brighter edges', use: 'around buttons' },
        ] },
      ],
      values: [],
      status: 'live',
      published: '2026-12-15',
      // The list needs room under the field, so this one is taller than the voice slice. 650, up from
      // 560, since the list is grouped by source: five short rows measure 272px where the flat wrap
      // was 164. 710, up again, for the tallest state: listening, three steps, and a group
      // for the one that is yours. On a window too short for it the stage scrolls; nothing is cut off.
      stage: { w: 1080, h: 1080 },
      fluidMin: 0,
      height: 710,
    },
  ],
}
