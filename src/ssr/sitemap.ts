import { withXMLResponse } from './response.js'
import { SitemapBuilder } from '../builders/sitemap-builder.js'
import type { ISitemapField } from '../interface.js'

/**
 * Generate server side sitemaps, support next13+ route.{ts,js} file.
 * @param fields
 * @param headers Custom request headers
 * @returns
 */
export const getServerSideSitemap = async (
  fields: ISitemapField[],
  headers = {},
) => {
  // Generate sitemap xml
  const contents = new SitemapBuilder().buildSitemapXml(fields)

  // Send response
  return withXMLResponse(contents, headers)
}
