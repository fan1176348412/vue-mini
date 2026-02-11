import { isArray, isObject } from "@vue/shared";
import { createVNode, isVNode, VNode } from "./vnode";

/**
 * h 函数，创建虚拟节点 vnode
 * @param type 标签名或组件类型
 * @param propsOrChildren 属性或子节点
 * @param children 子节点
 * @returns 虚拟节点
 */
export function h(type: any, propsOrChildren?: any, children?: any): VNode {
  const l = arguments.length
  // 参数长度为 2
  if (l === 2) {
    if (isObject(propsOrChildren) && !isArray(propsOrChildren)) {
      // 如果第二个参数是对象且是虚拟节点，则第为单个虚拟子节点
      if (isVNode(propsOrChildren)) {
        return createVNode(type, null, [propsOrChildren])
      }
      // 如果第二个参数是对象且不是虚拟节点，则为 props
      return createVNode(type, propsOrChildren)
    } else {
      // 如果第二个参数不是对象，则为子节点
      return createVNode(type, null, propsOrChildren)
    }
  } else {
    if (l > 3) {
      // 如果参数长度大于3，则将第三个参数及之后的参数作为子节点
      children = Array.prototype.slice.call(arguments, 2)
    } else if (l === 3 && isVNode(children)) {
      // 如果第三个参数是虚拟节点，放入数组
      children = [children]
    }
    // 构建虚拟节点
    return createVNode(type, propsOrChildren, children)
  }
}
