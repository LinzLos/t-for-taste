// Shape of an episode's meta.ts. Node reads these too (scripts/manifest.ts),
// so keep this file free of React and browser globals.
//
// An episode is a PROBLEM. A version is one answer to it.
//
// Until 2026-11-08 those were the same thing, so a build that carried on from the one before had to
// be published as a new episode — and then the old one was strictly the worse copy of it, sitting in
// the index for nobody to click. Four posts about the Listen Grip would have left three dead links
// and one live page. Versions now live together inside the episode they belong to: nothing
// supersedes anything, and no two episodes are the same problem.
//
// The diff is the point. The series argues that taste is a set of decisions, and a decision is only
// visible next to the thing it replaced — v1 → v2 is where the "nothing is written down" promise got
// broken on purpose, and you can only see that with both of them in one place.

export type MotionLibrary = 'motion' | 'gsap'

/** Episode numbers are padded in URLs and nowhere else. Lives here because this is the one shared
 *  file both the browser and Node already import, and App importing it from a chassis file would
 *  close a cycle (App → Frame → App). */
export const pad = (n: number) => String(n).padStart(2, '0')

/** One build of an episode. Everything that can differ between versions lives here. */
export interface Version {
  /** 1, 2, 3… Shown as "v1" and used in the URL: /#/01/v2. */
  v: number
  /** This build's own name — "Live Session", "The Short List". The episode's name is above it. */
  title: string
  /** The one physical idea this build commits to: plaster, rubber stamp, film leader… */
  material: string
  /** One library per version. Never both on the same element. */
  library: MotionLibrary
  /** What this version changed, in one line, in the reader's words. Omitted on v1 — nothing before it. */
  changed?: string
  /** The caption, in the reader's own questions. Each answer is one sentence. */
  caption: {
    /** What it is: the thing in one line. */
    is: string
    /** What it does: what happens when you use it. */
    does: string
    /** Why: the decision behind it. */
    why: string
    /** What it isn't, when honesty needs a fourth line. */
    not?: string
  }
  /** This version's colours, grouped, each with its one job in plain words. Restraint, shown. */
  palette?: { group: string; items: { hex: string; job: string; use?: string }[] }[]
  /** The actual numbers. This is the "if you're stealing this" block. */
  values: { label: string; value: string }[]
  /** Drafts stay out of episodes.json and off the switcher in a built site. Flip to 'live' to ship. */
  status: 'draft' | 'live'
  /** ISO date this version went live. */
  published?: string
  /** The social frame for this version. Defaults to 4:5 (1080×1350); square when the story is short. */
  stage?: { w: number; h: number }
  /** How tall it stands on the page, in px. Separate from the recording frame: the page is read, not
   *  filmed, so it is only as tall as the build needs, and the chassis scrolls it rather than cut it. */
  height?: number
  /** Body width from which it lays itself out fluidly instead of being scaled. Default 1000; 0 = always. */
  fluidMin?: number
}

export interface EpisodeMeta {
  /** Episode number, shown as "t no. 1" and used unpadded. Assigned when it publishes, never reserved. */
  number: number
  /** URL slug, matches the folder name minus the number prefix */
  slug: string
  /** The problem's name — "The Listen Grip". Steady across every version under it. */
  title: string
  /** One line for the episode list: what the exploration is about, in plain words. */
  blurb?: string
  /** Can the portfolio open this in an iframe, or should it link out? */
  embeddable: boolean
  /** Oldest first. The newest live one is what /#/01 lands on. */
  versions: Version[]
}

/** The newest live version, or undefined while an episode has only drafts. */
export const latestLive = (m: EpisodeMeta): Version | undefined =>
  m.versions.filter(v => v.status === 'live').sort((a, b) => b.v - a.v)[0]

/** What lands in public/episodes.json: the episode, flattened onto its newest live version.
 *  Deliberately the same shape the portfolio card has always read, so the restructure does not
 *  reach across repos — the card keeps working without a line changed. */
export interface ManifestEntry extends Omit<Version, 'status' | 'v' | 'title'> {
  number: number
  slug: string
  /** The EPISODE's title, not the build's — the card has always shown "The Listen Grip" and still does. */
  title: string
  /** The build's own name, for a card that wants to say which one it is pointing at. */
  versionTitle: string
  blurb?: string
  embeddable: boolean
  /** Which build this entry describes, and how many there are to flip between. */
  version: number
  versions: number
  url: string
  poster: string
}
