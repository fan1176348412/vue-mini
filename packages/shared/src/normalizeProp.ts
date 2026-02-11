import { isArray, isObject, isString } from "."

/**
 * 标准化 class
 * @param value 类名值
 * @returns 标准化后的类名字符串
 */
export function normalizeClass(value: unknown): string {
  let res = ''
  if (isString(value)) {
    res = value
  } else if (isArray(value)) {
    res = value.map(normalizeClass).join(' ')
  } else if (isObject(value)) {
    res = Object.keys(value)
      .filter(key => value[key])
      .join(' ')
  }
  return res
}

export type NormalizedStyle = Record<string, string | number>
/**
 * 标准化 style
 * @param value 样式值
 * @returns 标准化后的样式对象或字符串
 */
export function normalizeStyle(
  value: unknown
): NormalizedStyle | string | undefined {
  if (isArray(value)) {
    const res: NormalizedStyle = {}
    for (let i = 0; i < value.length; i++) {
      const item = value[i]
      const normalized = isString(item)
        ? parseStringStyle(item)
        : (normalizeStyle(item) as NormalizedStyle)
      if (normalized && isObject(normalized)) {
        for (const key in normalized) {
          res[key] = normalized[key]
        }
      }
    }
    return res
  } else if (isString(value)) {
    return value
  } else if (isObject(value)) {
    return value
  }
}

const listDelimiterRE = /;(?![^(]*\))/g
const propertyDelimiterRE = /:(.+)/

export function parseStringStyle(cssText: string) {
  const ret = {}
  cssText.split(listDelimiterRE).forEach(item => {
    if (item) {
      const tmp = item.split(propertyDelimiterRE)
      tmp.length > 1 && (ret[tmp[0].trim()] = tmp[1].trim())
    }
  })
  return ret
}