class EventEmitter {
  constructor() {
    // 使用一个对象存储事件名称和对应的回调数组
    this.emitter = {}
  }

  /**
   * 注册事件监听器
   * @param {string} event - 事件名称
   * @param {function} handler - 事件处理函数
   */
  on(event, handler) {
    if (this.emitter[event]) {
      this.emitter[event].push(handler)
    } else {
      this.emitter[event] = [handler]
    }
  }

  /**
   * 注销事件监听器
   * @param {string} event - 事件名称
   * @param {function} handler - 事件处理函数
   */
  off(event, handler) {
    if (!this.emitter[event]) return

    // 如果 handler 不传，则移除所有该事件的监听器
    if (!handler) {
      delete this.emitter[event]
    } else {
      this.emitter[event] = this.emitter[event].filter((cb) => cb !== handler)
    }
  }

  /**
   * 触发事件
   * @param {string} event - 事件名称
   * @param {...any} args - 事件参数
   */
  emit(event, ...args) {
    if (this.emitter[event]) {
      this.emitter[event].forEach((handler) => handler(...args))
    }
  }

  /**
   * 注册一次性事件监听器
   * @param {string} event - 事件名称
   * @param {function} handler - 事件处理函数
   */
  once(event, handler) {
    const wrapper = (...args) => {
      handler(...args)
      this.off(event, wrapper) // 触发后注销
    }
    this.on(event, wrapper)
  }

  /**
   * 获取当前注册的事件列表
   * @returns {Array} - 当前注册的事件列表
   */
  getEvents() {
    return Object.keys(this.emitter)
  }

  /**
   * 清空所有事件监听器
   */
  clear() {
    this.emitter = {}
  }
}

const eventEmitter = new EventEmitter()

export default eventEmitter
