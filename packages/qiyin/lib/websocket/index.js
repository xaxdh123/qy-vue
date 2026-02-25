import { isObject } from 'lodash-es'
import mitt from 'mitt'

/**
 * @copyright (c)2019
 * @author AndyLau <373804860@qq.com>
 * @package com.diansan.omni-channel
 * @version V1.0.11
 * @date 2019/6/25
 */
class DsWebSocketStatus {
  // 刚创建
  static CREATED = 'created'
  // 连接中
  static CONNECTING = 'connecting'
  // 已连接
  static CONNECTED = 'connected'
  // 连接失败
  static CONNECT_ERROR = 'connect_error'
  // socket错误
  static SOCKET_ERROR = 'socket_error'
  // 连接关闭
  static CLOSED = 'closed'

  static LABELS = {
    [DsWebSocketStatus.CREATED]: '初始化',
    [DsWebSocketStatus.CONNECTING]: '连接中...',
    [DsWebSocketStatus.CONNECTED]: '已连接',
    [DsWebSocketStatus.CONNECT_ERROR]: '连接失败',
    [DsWebSocketStatus.SOCKET_ERROR]: '服务异常',
    [DsWebSocketStatus.CLOSED]: '已断开'
  }
}

class DsWebSocket {
  _eventMap = new Map()
  _ee = mitt()
  constructor({
    url = '',
    // 设置大于0的毫秒数，则当连接关闭时自动重连
    keepAlive = 2000,
    // 消息回调
    onMessage = () => {},
    onMessageError = () => {},
    ...rest
  }) {
    this._url = url
    this._keepAlive = keepAlive
    this._onMessage = onMessage
    this._onMessageError = onMessageError
    this._connectPromise = null
    this._status = DsWebSocketStatus.CREATED
    this.wsk = null
    this.init(rest)
    return this
  }

  get wsStatus() {
    return this._status
  }

  init() {}
  connect() {
    const cs = this
    const { CONNECTING, CONNECTED, CONNECT_ERROR, SOCKET_ERROR, CLOSED } =
      DsWebSocketStatus
    // 重置连接请求
    if ([CLOSED, CONNECT_ERROR, SOCKET_ERROR].includes(cs._status)) {
      cs._connectPromise = null
      cs.wsk = null
    }
    // 缓存连接请求
    if (!cs._connectPromise) {
      this._emit(DsWebSocketStatus.CONNECTING)
      cs._connectPromise = new Promise((resolve, reject) => {
        cs._status = CONNECTING
        if (!window.WebSocket && !window.MozWebSocket) {
          const err = '当前浏览器不支持WebSocket'
          return reject(err)
        }
        try {
          cs.wsk = window.WebSocket
            ? new window.WebSocket(cs._url)
            : new window.MozWebSocket(cs._url)
          // 建立连接
          cs.wsk.onopen = () => {
            cs._status = CONNECTED
            this._emit(DsWebSocketStatus.CONNECTED)
            resolve()
          }
          // 连接关闭
          cs.wsk.onclose = () => {
            if (cs._status === CONNECTED) {
              // 由已连接变成关闭
              if (cs._keepAlive > 0) {
                // 自动重连
                setTimeout(() => {
                  cs.connect()
                }, cs._keepAlive)
              }
              cs._status = CLOSED
              this._emit(DsWebSocketStatus.CLOSED)
            } else if (cs._status === SOCKET_ERROR) {
              // 连接失败
              cs._status = CONNECT_ERROR
              const errMsg = 'WebSocket连接失败，请确认是否已启动打印组件'
              this._emit(DsWebSocketStatus.SOCKET_ERROR)
              reject(errMsg)
            }
          }
          // 错误
          cs.wsk.onerror = () => {
            cs._status = SOCKET_ERROR
          }
          // 消息通知
          cs.wsk.onmessage = (e) => cs.onmessage(e)
        } catch (err) {
          this._emit(DsWebSocketStatus.CONNECT_ERROR)
          cs._status = CONNECT_ERROR
          const errmsg = 'WebSocket连接失败' + ':' + (err.message || err)
          reject(errmsg)
        }
      })
    }
    return cs._connectPromise
  }

  // websocket消息通知
  onmessage(e) {
    const cs = this
    if (cs._onMessage) {
      cs._onMessage(e.data)
    }
  }

  // 发送数据
  send(data) {
    data = isObject(data) ? JSON.stringify(data) : data
    const cs = this
    cs.connect()
      .then(() => {
        cs.wsk.send(data)
      })
      .catch((e) => {})
  }

  addEventListener(type, listener) {
    this._ee.on(type, listener)
  }

  _emit(type) {
    this._ee.emit(type)
  }
}

export default DsWebSocket
export { DsWebSocket, DsWebSocketStatus }
