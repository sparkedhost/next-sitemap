// Keep compiled Next.js modules and their global hooks outside the CLI process.
export const appRouteWorker = String.raw`
const { parentPort, workerData } = require('node:worker_threads')
const { createRequire } = require('node:module')
const path = require('node:path')

async function discover() {
  const projectRequire = createRequire(path.join(workerData.projectDir, 'package.json'))
  let environment
  try {
    environment = projectRequire.resolve('next/dist/server/node-environment')
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error
  }
  if (environment) projectRequire(environment)

  const page = projectRequire(workerData.pagePath)
  let tree = (page.routeModule || page.default?.routeModule)?.userland?.loaderTree
  if (!tree) throw new Error('Compiled page does not expose an App Router loader tree')

  let params = [{}]
  let hasGenerator = false
  while (tree) {
    for (const kind of ['layout', 'page']) {
      const loader = tree[2]?.[kind]?.[0]
      if (!loader) continue
      const segment = await loader()
      if (typeof segment.generateStaticParams !== 'function') continue
      hasGenerator = true
      const nextParams = []
      for (const parent of params) {
        const generated = await segment.generateStaticParams({ params: parent })
        if (!Array.isArray(generated)) {
          throw new Error('generateStaticParams() must return an array')
        }
        for (const entry of generated) {
          if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
            throw new Error('generateStaticParams() must return parameter objects')
          }
          nextParams.push({ ...parent, ...entry })
        }
      }
      params = nextParams
    }
    tree = tree[1]?.children
  }
  parentPort.postMessage({ params, hasGenerator })
}

discover().catch((error) => parentPort.postMessage({ error: error.message }))
`
