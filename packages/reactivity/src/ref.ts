import { hasChanged } from "@vue/shared"
import { toReactive } from "./reactive"
import { trackEffects, triggerEffects } from "./effect"
import { createDep, Dep } from "./dep"

export interface Ref<T = any> {
  value: T
}

/**
 * 创建 ref 对象
 * @param value 初始值
 * @returns ref 对象
 */
export function ref(value?: unknown) {
  return createRef(value, false)
}

/**
 * 创建 ref 对象
 * @param rawValue 初始值
 * @param shallow 是否浅响应式
 * @returns ref 对象
 */
function createRef(rawValue: unknown, shallow: boolean) {
  if (isRef(rawValue)) {
    return rawValue
  }
  return new RefImpl(rawValue, shallow)
}

/**
 * 判断是否为 ref 对象
 * @param r 要判断的对象
 * @returns 是否为 ref 对象
 */
export function isRef(r: any): r is Ref {
  return !!(r && r.__v_isRef === true)
}

/**
 * ref 实现类
 */
class RefImpl<T> {
  /** 存储值 */
  private _value: T
  /** 原始值 */
  private _rawValue: T
  /** 依赖 */
  public dep?: Dep = undefined
  /** ref 对象标识 */
  public readonly __v_isRef = true

  constructor(value: T, public readonly __v_isShallow: boolean) {
    this._rawValue = value
    this._value = __v_isShallow ? value : toReactive(value)
  }

  /**
   * 获取值
   * @returns 值
   */
  get value() {
    trackRefValue(this)
    return this._value
  }

  /**
   * 设置值
   * @param newVal 新值
   */
  set value(newVal) {
    if (hasChanged(newVal, this._rawValue)) {
      this._rawValue = newVal
      this._value = this.__v_isShallow ? newVal : toReactive(newVal)
      triggerRefValue(this)
    }
  }
}

/**
 * 收集 ref 对象的依赖
 * @param ref ref 对象
 */
export function trackRefValue(ref) {
  trackEffects(ref.dep || (ref.dep = createDep()))
}

/**
 * 触发 ref 对象值的依赖
 * @param ref ref 对象
 */
export function triggerRefValue(ref) {
  ref.dep && triggerEffects(ref.dep)
}

