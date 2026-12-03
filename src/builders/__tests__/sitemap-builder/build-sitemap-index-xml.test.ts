import { describe, expect, test } from 'bun:test'
import { XMLParser, XMLValidator } from 'fast-xml-parser'
import { SitemapBuilder } from '../../sitemap-builder.js'
import { ExportableBuilder } from '../../exportable-builder.js'
import { withDefaultConfig } from '../../../utils/defaults.js'
import { getRuntimePaths } from '../../../utils/path.js'

describe('sitemap index lastmod', () => {
  test('supports mixed URLs and dated entries with valid XML', () => {
    const content = new SitemapBuilder().buildSitemapIndexXml([
      'https://example.com/sitemap-0.xml',
      {
        loc: 'https://example.com/sitemap.xml?start=1&end=2',
        lastmod: '2024-08-15T12:30:00+02:00',
      },
      { loc: 'https://example.com/sitemap-2.xml' },
    ])

    expect(XMLValidator.validate(content)).toBe(true)
    expect(new XMLParser().parse(content).sitemapindex.sitemap).toEqual([
      { loc: 'https://example.com/sitemap-0.xml' },
      {
        loc: 'https://example.com/sitemap.xml?start=1&end=2',
        lastmod: '2024-08-15T12:30:00+02:00',
      },
      { loc: 'https://example.com/sitemap-2.xml' },
    ])
    expect(content).toContain('<lastmod>2024-08-15T12:30:00+02:00</lastmod>')
  })

  test.each([true, false])(
    'generated entries respect autoLastmod=%s without dating external sitemaps',
    async (autoLastmod) => {
      const config = withDefaultConfig({
        siteUrl: 'https://example.com',
        autoLastmod,
        robotsTxtOptions: {
          additionalSitemaps: ['https://example.com/external.xml'],
        },
      })
      const builder = new ExportableBuilder(config, getRuntimePaths(config))
      const before = Date.now()
      await builder.registerSitemaps([[{ loc: 'https://example.com/page' }]])
      await builder.registerIndexSitemap()
      const content = builder.exportableList.find(
        (item) => item.type === 'sitemap-index',
      )!.content
      const [generated, external] = new XMLParser().parse(content).sitemapindex
        .sitemap

      expect(generated.loc).toBe('https://example.com/sitemap-0.xml')
      if (autoLastmod) {
        expect(new Date(generated.lastmod).toISOString()).toBe(
          generated.lastmod,
        )
        expect(Date.parse(generated.lastmod)).toBeGreaterThanOrEqual(before)
        expect(Date.parse(generated.lastmod)).toBeLessThanOrEqual(Date.now())
      } else {
        expect(generated.lastmod).toBeUndefined()
      }
      expect(external).toEqual({ loc: 'https://example.com/external.xml' })
    },
  )
})
