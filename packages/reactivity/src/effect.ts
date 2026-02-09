import { extend } from "@vue/shared"
import { ComputedRefImpl } from "./computed"
import { createDep, Dep } from "./dep"

export type EffectScheduler = (...args: any[]) => any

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
    // 先触发 computed 依赖，避免死循环
    if (effect.computed) {
      triggerEffect(effect)
    }
  }
  for (const effect of effects) {
    if (!effect.computed) {
      triggerEffect(effect)
    }
  }
}

/**
 * 触发指定依赖
 */
export function triggerEffect(effect: ReactiveEffect) {
  if (effect.scheduler) {
    effect.scheduler()
  } else {
    effect.run()
  }
}

/**
 * ReactiveEffect 类
 */
export class ReactiveEffect<T = any> {
  public computed?: ComputedRefImpl<T>
  constructor(public fn: () => T, public scheduler: EffectScheduler | null = null) { }
  run() {
    activeEffect = this
    return this.fn()
  }
  stop() { }
}

export interface ReactiveEffectOptions {
  lazy?: boolean
  scheduler?: EffectScheduler
}

/**
 * effect 函数
 * @param fn 回调函数
 */
export function effect(fn: () => void, options?: ReactiveEffectOptions) {
  const _effect = new ReactiveEffect(fn)
  if (options) {
    extend(_effect, options)
  }
  if (!options || !options.lazy) {
    _effect.run()
  }
}