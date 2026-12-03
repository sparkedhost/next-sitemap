import { expect, test } from 'bun:test'
import * as api from '../../index.js'

test('App Router sitemap helpers return XML Responses with custom headers', async () => {
  const sitemap = await api.getServerSideSitemap(
    [{ loc: 'https://example.com/about' }],
    { 'Cache-Control': 'max-age=60' },
  )
  expect(sitemap).toBeInstanceOf(Response)
  expect(sitemap.headers.get('Content-Type')).toBe('text/xml')
  expect(sitemap.headers.get('Cache-Control')).toBe('max-age=60')
  expect(await sitemap.text()).toContain('<loc>https://example.com/about</loc>')

  const index = await api.getServerSideSitemapIndex([
    'https://example.com/sitemap-0.xml',
  ])
  expect(await index.text()).toContain(
    '<loc>https://example.com/sitemap-0.xml</loc>',
  )
  expect(Object.keys(api).filter((name) => name.endsWith('Legacy'))).toEqual([])
})

test('server-side sitemap index supports child sitemap modification times', async () => {
  const index = await api.getServerSideSitemapIndex(
    [
      { loc: 'https://example.com/sitemap-0.xml', lastmod: '2024-08-15' },
      'https://example.com/sitemap-1.xml',
    ],
    { 'Cache-Control': 'max-age=60' },
  )

  expect(index.headers.get('Cache-Control')).toBe('max-age=60')
  expect(await index.text()).toContain(
    '<sitemap><loc>https://example.com/sitemap-0.xml</loc><lastmod>2024-08-15</lastmod></sitemap>',
  )
})
