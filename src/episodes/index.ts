// Components, lazy-loaded per version so one heavy build never taxes another.
import { lazy, type ComponentType } from 'react'
import { metas } from './registry'
import type { EpisodeMeta, Version } from './types'

// Keyed by "<episode slug>/v<n>", so two builds of one problem stay two separate chunks.
const loaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  'listen-grip/v1': () => import('./01-listen-grip/v1-live-session'),
  'listen-grip/v2': () => import('./01-listen-grip/v2-short-list'),
  'some-days/v1': () => import('./04-some-days'),
}

export interface Build { meta: EpisodeMeta; version: Version; Component: ComponentType }

/** Every build on the site, flattened: one route each. */
export const builds: Build[] = metas
  .slice()
  .sort((a, b) => a.number - b.number)
  .flatMap(meta =>
    meta.versions
      .slice()
      .sort((a, b) => a.v - b.v)
      .map(version => ({ meta, version, Component: lazy(loaders[`${meta.slug}/v${version.v}`]) })),
  )

export const episodes = metas.slice().sort((a, b) => a.number - b.number)

export { metas }
