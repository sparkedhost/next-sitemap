import { afterEach, beforeEach, expect, test } from 'bun:test'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { ManifestParser } from '../manifest-parser.js'
import { UrlSetBuilder } from '../../builders/url-set-builder.js'
import { withDefaultConfig } from '../../utils/defaults.js'
import { getRuntimePaths } from '../../utils/path.js'

let directory: string
beforeEach(async () => {
  directory = await mkdtemp(path.join(os.tmpdir(), 'sitemap-manifest-'))
  await mkdir(path.join(directory, 'server'))
})
afterEach(async () => {
  await rm(directory, { recursive: true, force: true })
})

const createParser = () => {
  const config = withDefaultConfig({
    siteUrl: 'https://example.com',
    sourceDir: directory,
  })
  return new ManifestParser(config, getRuntimePaths(config))
}

test('discovers App Router pages without a Pages Router build manifest', async () => {
  await writeFile(
    path.join(directory, 'server/app-paths-manifest.json'),
    JSON.stringify({
      '/page': 'app/page.js',
      '/(marketing)/about/page': 'app/(marketing)/about/page.js',
      '/api/route': 'app/api/route.js',
    }),
  )
  await writeFile(
    path.join(directory, 'prerender-manifest.json'),
    JSON.stringify({ routes: { '/products/one': {} }, notFoundRoutes: [] }),
  )
  const parser = createParser()
  const manifest = await parser.loadManifest()
  expect(manifest.appPaths).toEqual(['/', '/about'])
  const fields = await new UrlSetBuilder(parser.config, manifest).createUrlSet()
  expect(fields.map(({ loc }) => loc)).toEqual([
    'https://example.com',
    'https://example.com/about',
    'https://example.com/products/one',
  ])
})

test('rejects a build containing only Pages Router manifests', async () => {
  await writeFile(
    path.join(directory, 'build-manifest.json'),
    JSON.stringify({ pages: { '/legacy': [] } }),
  )
  await expect(createParser().loadManifest()).rejects.toThrow(
    'Unable to find App Router manifest',
  )
})
