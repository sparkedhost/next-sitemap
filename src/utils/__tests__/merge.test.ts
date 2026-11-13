import { expect, test } from 'bun:test'
import { combineMerge, overwriteMerge } from '../merge.js'

test('config merges preserve nested settings and replace or combine arrays', () => {
  const base = { nested: { enabled: true, paths: ['/one'] } }
  const override = { nested: { paths: ['/one', '/two'] } }
  expect(overwriteMerge(base, override)).toEqual({
    nested: { enabled: true, paths: ['/one', '/two'] },
  })
  expect(combineMerge(base, override)).toEqual({
    nested: { enabled: true, paths: ['/one', '/two'] },
  })
  expect(overwriteMerge(base, { nested: { paths: [] } })).toEqual({
    nested: { enabled: true, paths: [] },
  })
  expect(base.nested.paths).toEqual(['/one'])
})
