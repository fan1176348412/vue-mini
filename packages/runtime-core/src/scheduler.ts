/** 微任务队列是否处于等待执行状态 */
let isFlushPending = false

/** 微任务队列 */
const pendingPreFlushCbs: Function[] = []

/** 微任务队列执行 Promise */
const resolvedPromise = Promise.resolve()

/** 当前微任务队列执行 Promise */
let currentFlushPromise: Promise<void> | null = null

/**
 * 将回调函数添加到微任务队列中
 * @param cb 回调函数
 */
export function queuePreFlushCb(cb: Function) {
  queueCb(cb, pendingPreFlushCbs)
}

/**
 * 将回调函数添加到微任务队列中
 * @param cb 回调函数
 * @param pendingQueue 微任务队列
 */
function queueCb(cb: Function, pendingQueue: Function[]) {
  pendingQueue.push(cb)
  queueFlush()
}

/**
 * 触发微任务队列等待执行
 */
function queueFlush() {
  if (!isFlushPending) {
    isFlushPending = true
    currentFlushPromise = resolvedPromise.then(flushJobs)
  }
}

/**
 * 微任务队列执行
 */
function flushJobs() {
  isFlushPending = false
  flushPreFlushCbs()
}

/**
 * 清空并执行微任务队列中的回调函数
 */
export function flushPreFlushCbs() {
  if (pendingPreFlushCbs.length) {
    let activePreFlushCbs = [...new Set(pendingPreFlushCbs)]
    pendingPreFlushCbs.length = 0

    for (let i = 0; i < activePreFlushCbs.length; i++) {
      activePreFlushCbs[i]()
    }
  }
}