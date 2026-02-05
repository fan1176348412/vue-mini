import { isFunction } from "@vue/shared"
import { Dep } from "./dep"
import { ReactiveEffect } from "./effect"
import { trackRefValue, triggerRefValue } from "./ref"

/**
 * 计算属性
 * @param getterOrOptions 计算函数或选项对象
 * @returns 计算属性对象
 */
export function computed(getterOrOptions) {
  let getter

  // 如果是函数，则只有 getter 函数
  const onlyGetter = isFunction(getterOrOptions)
  if (onlyGetter) {
    getter = getterOrOptions
  }

  // 创建 ComputedRefImpl 对象  
  const cRef = new ComputedRefImpl(getter)

  return cRef
}

export class ComputedRefImpl<T> {
  /** 依赖 */
  public dep?: Dep = undefined
  /** 缓存的计算值 */
  private _value!: T
  /** effect 对象，用于自身的 effect 作用 */
  public readonly effect: ReactiveEffect<T>
  /** ref 标识 */
  public readonly __v_isRef = true

  /**
   * 数据是否脏了，默认值为 true
   * @description 有两个作用：
   * 1. 在 getter 中，只有脏了才重新执行计算
   * 2. 当依赖修改，调度器执行时，会把 _dirty 设为 true，在 getter 执行时触发计算
   */
  public _dirty = true

  /**
   * 构造函数
   * @param getter 回调函数
   * @description 构建 effect 对象，当依赖修改时，会触发调度器
   */
  constructor(getter) {
    this.effect = new ReactiveEffect(getter, () => {
      // 调度器中将数据置为脏状态，同时触发依赖更新，在依赖函数中会触发 getter，实现重新计算
      // 同时，_dirty 作为标志位，避免重复触发 trigger，与 triggerEffects 中「先执行 computed 依赖，再执行普通依赖」的逻辑配合，避免死循环
      if (!this._dirty) {
        this._dirty = true
        triggerRefValue(this)
      }
    })
    this.effect.computed = this
  }

  /**
   * 获取计算值
   * @description track 依赖；同时在数据脏时，重新执行计算
   */
  get value() {
    trackRefValue(this)
    if (this._dirty) {
      this._dirty = false
      this._value = this.effect.run()!
    }
    return this._value
  }
}
