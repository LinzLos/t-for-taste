// Writes public/episodes.json from the live episodes in the registry.
// Runs on `npm run manifest` and automatically before `npm run build`.
import { writeFileSync, mkdirSync } from 'node:fs'
import { metas } from '../src/episodes/registry'
import { latestLive, pad, type ManifestEntry } from '../src/episodes/types'

// Netlify is the one live home; GitHub Pages was retired 2026-09-10.
const SITE = process.env.SITE_URL ?? 'https://t-for-taste.netlify.app'

// One entry per EPISODE, flattened onto its newest live build. Drafts never appear, so a version in
// progress cannot reach the portfolio card early. The entry keeps the shape it has always had —
// `title` is still the episode's name, so the card goes on working with nothing changed over there.
const entries: ManifestEntry[] = metas
  .flatMap(m => {
    const v = latestLive(m)
    if (!v) return []
    const { status: _status, v: version, title: versionTitle, ...rest } = v
    void _status
    return [{
      ...rest,
      number: m.number,
      slug: m.slug,
      title: m.title,
      versionTitle,
      blurb: m.blurb,
      embeddable: m.embeddable,
      version,
      versions: m.versions.filter(x => x.status === 'live').length,
      url: `${SITE}/#/${pad(m.number)}`,
      // The poster is of the build the entry describes: 01.png for v1, 01-v2.png for v2. v1 keeps
      // the plain name it was published under, so its address never changes.
      poster: `${SITE}/posters/${pad(m.number)}${version > 1 ? `-v${version}` : ''}.png`,
    }]
  })
  .sort((a, b) => b.number - a.number)

mkdirSync('public', { recursive: true })
writeFileSync('public/episodes.json', JSON.stringify({ series: 't for taste', generated: new Date().toISOString(), episodes: entries }, null, 2) + '\n')
const builds = metas.reduce((n, m) => n + m.versions.length, 0)
console.log(`episodes.json: ${entries.length} live of ${metas.length} episodes, ${builds} builds`)
