import { createDep, Dep } from "./dep"

type KeyToDepMap = Map<any, Dep>

const targetMap = new WeakMap<any, KeyToDepMap>()

/**
 * 当前激活的 ReactiveEffect
 */
let activeEffect: ReactiveEffect | undefined

/**
 * track 函数，将当前激活的 ReactiveEffect 添加到 targetMap 中
 * @param target 原始对象
 * @param key 属性
 * @returns 
 */
export function track(target: object, key: unknown) {
  if (!activeEffect) return
  let depsMap = targetMap.get(target)
  if (!depsMap) {
    targetMap.set(target, (depsMap = new Map()))
  }
  let dep = depsMap.get(key)
  if (!dep) {
    depsMap.set(key, (dep = createDep()))
  }
  trackEffects(dep)
}

/**
 * 将当前激活的 ReactiveEffect 添加到 dep 中
 * @param dep 依赖集合
 */
export function trackEffects(dep: Dep) {
  dep.add(activeEffect!)
}

/**
 * trigger 函数，触发 target 的 key 属性的 effect
 * @param target 原始对象
 * @param key 属性
 * @param newValue 新值
 */
export function trigger(target: object, key: unknown) {
  const depsMap = targetMap.get(target)
  if (!depsMap) return
  const dep = depsMap.get(key)
  if (!dep) return
  triggerEffects(dep)
}

/**
 * 依次触发 dep 中的依赖
 * @param dep 依赖集合
 */
export function triggerEffects(dep: Dep) {
  // const effects = isArray(dep) ? dep : [...dep]
  const effects = dep
  for (const effect of effects) {
    triggerEffect(effect)
  }
}

/**
 * 触发指定依赖
 */
export function triggerEffect(effect: ReactiveEffect) {
  effect.run()
}

/**
 * ReactiveEffect 类
 */
export class ReactiveEffect<T = any> {
  constructor(public fn: () => T) { }
  run() {
    activeEffect = this
    return this.fn()
  }
}

/**
 * effect 函数
 * @param fn 回调函数
 */
export function effect(fn: () => void) {
  const _effect = new ReactiveEffect(fn)
  _effect.run()
}