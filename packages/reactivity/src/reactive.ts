import { isObject } from '@vue/shared';
import { mutableHandlers } from './baseHandlers';

enum ReactiveFlags {
  IS_REACTIVE = '__v_isReactive',
}

/**
 * 响应式 Map 缓存对象
 * key: 原始对象
 * value: 响应式对象
 */
const reactiveMap = new WeakMap<object, any>()

/**
 * 为复杂数据类型，创建响应式对象
 * @param target 原始对象
 * @returns 代理对象
 */
export function reactive(target: object) {
  return createReactiveObject(target, mutableHandlers, reactiveMap)
}

/**
 * 创建响应式对象
 * @param target 原始对象
 * @param baseHandlers 基础处理器
 * @param proxyMap 响应式 Map 缓存对象
 * @returns 代理对象
 */
function createReactiveObject(target: object, baseHandlers: ProxyHandler<object>, proxyMap: WeakMap<object, any>) {
  // 如果该实例已被代理，则直接返回
  const existingProxy = proxyMap.get(target)
  if (existingProxy) {
    return existingProxy
  }
  // 未被代理，则创建代理对象
  const proxy = new Proxy(target, baseHandlers)
  // 标识为 reactive 对象
  proxy[ReactiveFlags.IS_REACTIVE] = true
  // 缓存代理对象
  proxyMap.set(target, proxy)
  // 返回代理对象
  return proxy
}

/**
 * 为复杂数据类型，创建响应式对象
 * @param value 原始值
 * @returns 响应式对象/原始值
 */
export function toReactive(value: any) {
  return isObject(value) ? reactive(value) : value
}

/**
 * 判断是否为 reactive 对象
 * @param value 要判断的值
 * @returns 是否为 reactive 对象
 */
export function isReactive(value: any): boolean {
  return !!(value && value[ReactiveFlags.IS_REACTIVE])
}