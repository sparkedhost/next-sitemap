type PlainObject = Record<string, unknown>

const isPlainObject = (value: unknown): value is PlainObject => {
  if (value === null || typeof value !== 'object') return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

const mergeConfigs = (
  configs: object[],
  combineArrays: boolean,
): PlainObject => {
  const result: PlainObject = {}
  for (const config of configs) {
    for (const [key, value] of Object.entries(config)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue
      }
      const previous = result[key]
      if (Array.isArray(previous) && Array.isArray(value)) {
        result[key] = combineArrays
          ? [...new Set([...previous, ...value])]
          : value
      } else if (isPlainObject(previous) && isPlainObject(value)) {
        result[key] = mergeConfigs([previous, value], combineArrays)
      } else {
        result[key] = value
      }
    }
  }
  return result
}

export const overwriteMerge = <T>(...configs: Array<Partial<T>>): T => {
  return mergeConfigs(configs, false) as T
}

export const combineMerge = <T>(...configs: Array<Partial<T>>): T => {
  return mergeConfigs(configs, true) as T
}
