import { track, trigger } from './effect';

/**
 * 创建 getter 函数
 * @returns getter 函数
 */
function createGetter() {
  return function get(target: object, key: string | symbol, receiver: object) {
    const res = Reflect.get(target, key, receiver)
    track(target, key)
    return res
  }
}

/**
 * 创建 setter 函数
 * @returns setter 函数
 */
function createSetter() {
  return function set(target: object, key: string | symbol, value: unknown, receiver: object) {
    const result = Reflect.set(target, key, value, receiver)
    trigger(target, key)
    return result
  }
}

const get = createGetter()
const set = createSetter()

export const mutableHandlers = {
  get,
  set
}