import path from 'node:path'
import { Worker } from 'node:worker_threads'
import type { IConfig } from '../interface.js'
import { loadJSON } from '../utils/file.js'
import { isNextInternalUrl } from '../utils/url.js'
import { appRouteWorker } from './app-route-worker.js'

type Params = Record<string, unknown>
type DiscoveryResult = {
  params?: Params[]
  hasGenerator?: boolean
  error?: string
}

export const resolveAppRoute = (route: string, params: Params): string => {
  const segments: string[] = []
  for (const segment of route.split('/').filter(Boolean)) {
    const match = segment.match(
      /^\[\[(?:\.\.\.)([^\]]+)\]\]$|^\[(\.\.\.)?([^\]]+)\]$/,
    )
    if (!match) {
      segments.push(segment)
      continue
    }
    const optional = Boolean(match[1])
    const catchAll = optional || Boolean(match[2])
    const name = match[1] || match[3]
    const value = params[name]
    if (optional && (value == null || value === false)) continue
    const values = catchAll ? value : [value]
    if (!Array.isArray(values) || (!optional && values.length === 0)) {
      throw new Error(`Missing or invalid parameter "${name}" for ${route}`)
    }
    for (const part of values) {
      if (typeof part !== 'string' || !part || part === '.' || part === '..') {
        throw new Error(`Missing or invalid parameter "${name}" for ${route}`)
      }
      segments.push(encodeURIComponent(part))
    }
  }
  return `/${segments.join('/')}`
}

const generateParams = (
  pagePath: string,
  projectDir: string,
  timeout: number,
): Promise<DiscoveryResult> =>
  new Promise((resolve, reject) => {
    const worker = new Worker(appRouteWorker, {
      eval: true,
      workerData: { pagePath, projectDir },
      stdout: true,
      stderr: true,
    })
    // Drain userland logging without mixing it into sitemap output.
    worker.stdout?.resume()
    worker.stderr?.resume()
    const timer = setTimeout(() => {
      reject(new Error(`generateStaticParams() timed out after ${timeout}ms`))
      void worker.terminate()
    }, timeout)
    worker.once('message', (result: DiscoveryResult) => {
      clearTimeout(timer)
      resolve(result)
      void worker.terminate()
    })
    worker.once('error', (error) => {
      clearTimeout(timer)
      reject(error)
    })
    worker.once('exit', (code) => {
      clearTimeout(timer)
      reject(
        new Error(
          `Route discovery worker exited before returning params (${code})`,
        ),
      )
    })
  })

export const discoverAppPaths = async (
  buildDir: string,
  projectDir: string,
  config: IConfig,
): Promise<string[]> => {
  if (config.discoverAppRoutes === false) return []
  const manifest = await loadJSON<Record<string, string>>(
    path.join(buildDir, 'server', 'app-paths-manifest.json'),
  )
  if (!manifest) return []
  const routes = await loadJSON<Record<string, string>>(
    path.join(buildDir, 'app-path-routes-manifest.json'),
  )
  const timeout = config.appRouteDiscoveryTimeoutMs ?? 30000
  if (!Number.isFinite(timeout) || timeout <= 0) {
    throw new Error('appRouteDiscoveryTimeoutMs must be a positive number')
  }
  const paths = new Set<string>()
  for (const [appPath, filename] of Object.entries(manifest)) {
    if (!appPath.endsWith('/page')) continue
    const segments = appPath.split('/').filter(Boolean)
    if (
      segments.some(
        (segment) => segment.startsWith('@') || /^\(\.{1,3}\)/.test(segment),
      )
    )
      continue
    const route =
      routes?.[appPath] ??
      `/${segments
        .slice(0, -1)
        .filter((segment) => !/^\(.*\)$/.test(segment))
        .join('/')}`
    if (!route.includes('[')) {
      if (!isNextInternalUrl(route)) paths.add(route)
      continue
    }
    try {
      const pagePath = path.resolve(buildDir, 'server', filename)
      const result = await generateParams(pagePath, projectDir, timeout)
      if (result.error) throw new Error(result.error)
      if (!result.hasGenerator)
        throw new Error(
          'No generateStaticParams() export; runtime paths cannot be enumerated',
        )
      const generated = (result.params ?? []).map((params) =>
        resolveAppRoute(route, params),
      )
      generated.forEach((entry) => paths.add(entry))
    } catch (error) {
      console.warn(
        `[next-sitemap] Could not discover ${route}: ${
          (error as Error).message
        }`,
      )
    }
  }
  return [...paths]
}
