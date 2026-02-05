export const isObject = (val: unknown) =>
  val !== null && typeof val === 'object'

export const hasChanged = (val: any, oldVal: any) =>
  !Object.is(val, oldVal)

export const isFunction = (val: unknown) =>
  typeof val === 'function'