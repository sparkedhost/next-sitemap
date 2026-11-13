/* eslint-disable @typescript-eslint/no-non-null-assertion */
import type {
  INextManifest,
  IPreRenderManifest,
  IRuntimePaths,
  IConfig,
} from '../interface.js'
import { loadJSON } from '../utils/file.js'
import fg from 'fast-glob'
import path from 'node:path'
import { discoverAppPaths } from './app-route-parser.js'

export class ManifestParser {
  config: IConfig
  runtimePaths: IRuntimePaths

  constructor(config: IConfig, runtimePaths: IRuntimePaths) {
    this.config = config
    this.runtimePaths = runtimePaths
  }
  /**
   * Return paths of html files if config.output = "export"
   * @param exportFolder
   * @returns
   */
  async getStaticExportPages(config: IConfig, exportFolder: string) {
    // Skip this step if config.output is not export mode
    if (config?.output !== 'export') {
      return []
    }

    // Get html file paths using glob
    const htmlFiles = await fg(`${exportFolder}/**/*.html`)

    // Cleanup files
    return htmlFiles?.map((file) =>
      file
        .replace(exportFolder, '')
        .replace('index', '')
        .replace('.html', '')
        .trim(),
    )
  }

  async loadManifest(): Promise<INextManifest> {
    const appPathsManifest = await loadJSON<Record<string, string>>(
      this.runtimePaths.APP_PATHS_MANIFEST,
    )

    if (this.config.output !== 'export' && !appPathsManifest) {
      throw new Error(
        'Unable to find App Router manifest. Run `next build` first.',
      )
    }

    // Load pre-render manifest
    const preRenderManifest = await loadJSON<IPreRenderManifest>(
      this.runtimePaths.PRERENDER_MANIFEST,
    )

    // Get static export path when output is set as "export"
    const staticExportPages = await this.getStaticExportPages(
      this.config,
      this.runtimePaths.STATIC_EXPORT_ROOT,
    )

    return {
      preRender: preRenderManifest,
      staticExportPages,
      appPaths: await discoverAppPaths(
        path.dirname(path.dirname(this.runtimePaths.APP_PATHS_MANIFEST)),
        process.cwd(),
        this.config,
      ),
    }
  }
}
