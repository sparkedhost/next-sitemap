import type { IPreRenderManifest, INextManifest } from '../interface.js'

export const sampleAppPaths: string[] = ['/', '/[dynamic]']

export const samplePreRenderManifest: IPreRenderManifest = {
  routes: {
    '/page-0': {},
    '/page-1': {},
    '/page-2': {},
    '/page-3': {},
  },
  notFoundRoutes: [],
}

export const sampleManifest: INextManifest = {
  appPaths: sampleAppPaths,
  preRender: samplePreRenderManifest,
}

export const sampleLocalizedAppPaths: string[] = ['/', '/about', '/[dynamic]']

export const sampleLocalizedPreRenderManifest: IPreRenderManifest = {
  routes: {
    '/': {},
    '/fr': {},
    '/about': {},
    '/fr/about': {},
    '/page-0': {},
    '/page-1': {},
    '/page-1': {},
    '/page-2': {},
    '/fr/page-2': {},
    '/page-3': {},
  },
  notFoundRoutes: [],
}

export const sampleLocalizedManifest: INextManifest = {
  appPaths: sampleLocalizedAppPaths,
  preRender: sampleLocalizedPreRenderManifest,
}

export const sampleNotFoundRoutesAppPaths: string[] = [
  '/',
  '/about',
  '/only-nl',
  '/[dynamic]',
]
export const sampleNotFoundRoutesPreRenderManifest: IPreRenderManifest = {
  routes: {
    '/': {},
    '/fr': {},
    '/nl-NL': {},

    '/about': {},
    '/fr/about': {},
    '/nl-NL/about': {},

    '/only-nl': {},
    '/fr/only-nl': {},
    '/nl-NL/only-nl': {},

    '/page-0': {},
    '/fr/page-0': {},
    '/nl-NL/page-0': {},

    '/page-1': {},
    '/fr/page-1': {},
    '/nl-NL/page-1': {},
  },
  notFoundRoutes: [
    '/fr',
    '/nl-NL/about',
    '/only-nl',
    '/fr/only-nl',
    '/nl-NL/page-0',
    '/fr/page-1',
    '/nl-NL/page-1',
  ],
}

export const sampleNotFoundRoutesManifest: INextManifest = {
  appPaths: sampleNotFoundRoutesAppPaths,
  preRender: sampleNotFoundRoutesPreRenderManifest,
}
