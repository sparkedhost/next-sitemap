import { SitemapBuilder } from '../builders/sitemap-builder.js'
import { withXMLResponse } from './response.js'

/**
 * Generate index sitemaps on server side, support next13+ route.{ts,js} file.
 * @param sitemaps
 * @param headers Custom request headers
 * @returns
 */
export const getServerSideSitemapIndex = async (
  sitemaps: string[],
  headers = {},
) => {
  // Generate index sitemap xml content
  const indexContents = new SitemapBuilder().buildSitemapIndexXml(sitemaps)

  // Return response
  return withXMLResponse(indexContents, headers)
}
