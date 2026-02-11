import { isArray, isFunction, isObject, isString, ShapeFlags, normalizeClass, normalizeStyle } from "@vue/shared"

export const Text = Symbol('Text')
export const Comment = Symbol('Comment')
export const Fragment = Symbol('Fragment')

export interface VNode {
  __v_isVNode: true
  type: any
  props: any
  children: any
  shapeFlag: number
}

export function isVNode(value: any): value is VNode {
  return value?.__v_isVNode
}

/**
 * 创建虚拟节点
 * @param type 节点类型
 * @param props 节点属性
 * @param children 子节点
 * @returns 虚拟节点
 */
export function createVNode(type: any, props: any = null, children: any = null): VNode {
  // props 处理
  if (props) {
    let { class: klass, style } = props
    if (klass && !isString(klass)) {
      props.class = normalizeClass(klass)
    }
    if(style && isObject(style)){
      props.style = normalizeStyle(style)
    }
  }
  // shapeFlag 设定
  const shapeFlag =
    isString(type)
      ? ShapeFlags.ELEMENT
      : isObject(type)
        ? ShapeFlags.STATEFUL_COMPONENT
        : 0

  // 构建虚拟节点
  return createBaseVNode(type, props, children, shapeFlag)
}

/**
 * 构建基础虚拟节点
 * @param type 节点类型
 * @param props 节点属性
 * @param children 子节点
 * @param shapeFlag 节点类型标志
 * @returns 虚拟节点
 */
function createBaseVNode(type, props, children, shapeFlag): VNode {
  const vnode = {
    __v_isVNode: true,
    type,
    props,
    children,
    shapeFlag,
  } as VNode

  // 处理子节点
  normalizeChildren(vnode, children)

  return vnode
}

/**
 * 处理子节点，设置 shapeFlag
 * @param vnode 原始虚拟节点
 * @param children 子节点
 */
function normalizeChildren(vnode: VNode, children: any) {
  let type = 0

  if (children === null) {
    children = null
  } else if (isArray(children)) {
    type = ShapeFlags.ARRAY_CHILDREN
  } else if (isObject(children)) {

  } else if (isFunction(children)) {

  } else {
    children = String(children)
    type = ShapeFlags.TEXT_CHILDREN
  }

  vnode.children = children
  vnode.shapeFlag |= type
}