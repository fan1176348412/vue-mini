import { ReactiveEffect } from "./effect";

export type Dep = Set<ReactiveEffect> 

/**
 * 创建依赖集合
 * @param effects 初始依赖
 * @returns 依赖集合
 */
export const createDep = (effects?: ReactiveEffect[]): Dep => {
  const dep = new Set<ReactiveEffect>(effects)
  return dep
}