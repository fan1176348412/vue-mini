export * from './normalizeProp'
export * from './shapeFlags'

export const isObject = (val: unknown): val is Record<any, any> =>
  val !== null && typeof val === 'object'

export const hasChanged = (val: any, oldVal: any) =>
  !Object.is(val, oldVal)

export const isFunction = (val: unknown) =>
  typeof val === 'function'

export const isArray = (val: unknown) =>
  Array.isArray(val)

export const isString = (val: unknown) =>
  typeof val === 'string'

export const extend = Object.assign

export const EMPTY_OBJ: { readonly [key: string]: any } = {}
