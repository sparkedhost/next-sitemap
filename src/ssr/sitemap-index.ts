import { SitemapBuilder } from '../builders/sitemap-builder.js'
import type { ISitemapIndexField } from '../interface.js'
import { withXMLResponse } from './response.js'

/**
 * Generate index sitemaps on server side, support next13+ route.{ts,js} file.
 * @param sitemaps URLs or entries with the child sitemap's modification time
 * @param headers Custom request headers
 * @returns
 */
export const getServerSideSitemapIndex = async (
  sitemaps: (string | ISitemapIndexField)[],
  headers = {},
) => {
  // Generate index sitemap xml content
  const indexContents = new SitemapBuilder().buildSitemapIndexXml(sitemaps)

  // Return response
  return withXMLResponse(indexContents, headers)
}
