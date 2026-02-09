import { isReactive, isRef, ReactiveEffect, toReactive } from "@vue/reactivity"
import { EMPTY_OBJ, hasChanged, isFunction, isObject } from "@vue/shared"
import { queuePreFlushCb } from "./scheduler"

export interface WatchOptions<immediate = boolean> {
  immediate?: immediate
  deep?: boolean
}

/**
 * 监听 reactive 对象或函数，当对象或函数发生变化时，调用回调函数
 * @param source 监听源
 * @param cb 回调函数
 * @param options 选项
 * @returns 停止监听方法
 */
export function watch(source, cb: Function, options?: WatchOptions) {
  return doWatch(source, cb, options)
}

/**
 * watch 逻辑
 * @param source 监听源
 * @param cb 回调函数
 * @param options 选项
 * @returns 停止监听方法
 */
function doWatch(
  source,
  cb: Function,
  { immediate, deep }: WatchOptions = EMPTY_OBJ
) {
  let getter: () => any

  // 如果是 ref 对象，effect 函数为一个返回 ref.value 的箭头函数
  if (isRef(source)) {
    getter = () => source.value
  }
  // 如果是 reactive 对象，effect 函数为一个返回 source 的箭头函数，并设置深度监听
  else if (isReactive(source)) {
    getter = () => source
    deep = true
  }
  // 如果是函数，effect 函数为一个返回函数执行结果的箭头函数
  else if (isFunction(source)) {
    getter = () => source()
  } else {
    getter = () => { }
  }

  // 如果是深度监听，则 effect 函数为一个遍历「原 getter 的返回值」的箭头函数
  if (cb && deep) {
    const baseGetter = getter
    getter = () => traverse(baseGetter())
  }

  /**
   * 旧值，初始值为空对象
   */
  let oldValue

  /**
   * 通过 effect.run() 获取新值，同时触发回调函数
   */
  const job = () => {
    if (cb) {
      const newValue = effect.run()
      if (deep || hasChanged(newValue, oldValue)) {
        cb(newValue, oldValue)
        oldValue = newValue
      }
    }
  }

  /**
   * 调度器，用于将 job 函数添加到预刷新队列中
   */
  let scheduler = () => queuePreFlushCb(job)

  const effect = new ReactiveEffect(getter, scheduler)

  if (cb) {
    // 如果需要立即执行，则执行 job 函数，执行 effect.run 触发依赖收集并获取新值，同时触发回调函数
    if (immediate) {
      job()
    }
    // 否则，执行 effect.run 触发依赖收集并获取新值
    else {
      oldValue = effect.run()
    }
  } else {
    effect.run()
  }

  return () => {
    effect.stop()
  }
}

/**
 * 遍历 value，递归遍历所有属性，以触发所有属性的依赖收集
 * @param value 要遍历的值
 * @returns 遍历后的 value，即原 value
 */
export function traverse(value: unknown) {
  if (!isObject(value)) {
    return value
  }
  for (const key in value as object) {
    traverse(value[key])
  }
  return value
}
