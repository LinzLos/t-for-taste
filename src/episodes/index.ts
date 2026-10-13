// Components, lazy-loaded per route so one heavy episode never taxes another.
import { lazy } from 'react'
import { metas } from './registry'

const loaders: Record<string, () => Promise<{ default: React.ComponentType }>> = {
  'live-session': () => import('./01-live-session'),
  'short-list': () => import('./02-short-list'),
  'some-days': () => import('./04-some-days'),
}

export const episodes = metas
  .slice()
  .sort((a, b) => a.number - b.number)
  .map(meta => ({ meta, Component: lazy(loaders[meta.slug]) }))

export { metas }
