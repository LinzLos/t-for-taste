import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { Frame } from './chassis/Frame'
import { ReducedMotionProvider } from './chassis/reduced-motion'
import { builds } from './episodes'
import { latestLive } from './episodes/types'
import { Index } from './Index'

// /#/01 is the episode's own address and always has been, so it keeps working and lands on the newest
// LIVE build — a draft never greets someone arriving from a post. /#/01/v1 pins a particular one.
// Drafts stay reachable by their direct address, which is how a Netlify preview gets looked at; they
// are only kept out of episodes.json and marked on the switcher.
function Episode({ pinned }: { pinned?: boolean }) {
  const { num, ver } = useParams()
  const n = Number(num)
  const forEpisode = builds.filter(b => b.meta.number === n)
  if (!forEpisode.length) return <Navigate to="/" replace />

  const wanted = pinned ? Number(String(ver).replace(/^v/i, '')) : latestLive(forEpisode[0].meta)?.v
  const build = forEpisode.find(b => b.version.v === wanted)
  // A pinned version that does not exist, or an episode with nothing live yet: fall back to the newest
  // build there is rather than a dead end, because the address was right even if the version was not.
  const chosen = build ?? forEpisode[forEpisode.length - 1]
  const { meta, version, Component } = chosen

  return (
    <Frame meta={meta} version={version} versions={forEpisode.map(b => b.version)}>
      <Component />
    </Frame>
  )
}

// HashRouter so GitHub Pages needs no 404 rewrite. Record mode is /#/01?record
export default function App() {
  return (
    <ReducedMotionProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/:num" element={<Episode />} />
          <Route path="/:num/:ver" element={<Episode pinned />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </ReducedMotionProvider>
  )
}
