import eventEmitter from './EventEmitter'

/**
 * 触发屏幕宽度变化事件
 * 主要判断当前是否为移动端
 * true就是移动端
 */
export const widthMitt = () => {
  let flag = true
  document.body.clientWidth > 840 ? (flag = false) : (flag = true)
  eventEmitter.emit('screenW', flag)
}

/**
 * 监听屏幕宽度变化事件
 * flag为true就是移动端
 * @param {Function} callback - 当屏幕宽度变化时调用的回调函数
 */
export const widthOnMitt = (callback) => {
  eventEmitter.on('screenW', callback)
}

// 加载状态计数器
let loadingCount = 0

/**
 * 触发画布加载状态变化事件
 * @param {Boolean} val - 加载状态
 */
export const loadingMitt = (val) => {
  eventEmitter.emit('loading', val)
}

/**
 * 开始一个加载任务
 */
export const startLoadingTask = () => {
  loadingCount++
  // 任务开始时，始终触发 loading 状态为 true
  if (loadingCount === 1) {
    loadingMitt(true)
  }
}

/**
 * 结束一个加载任务
 */
export const stopLoadingTask = () => {
  if (loadingCount > 0) {
    loadingCount--
  }

  // 当所有加载任务都完成时，触发 loading 状态为 false
  if (loadingCount === 0) {
    loadingMitt(false)
  }
}

/**
 * 监听画布加载状态变化事件
 * @param {Function} callback - 当加载状态变化时调用的回调函数
 */
export const loadingOnMitt = (callback) => {
  eventEmitter.on('loading', callback)
}

/**
 * 触发画布尺寸变化事件
 * @param {Object} val - 画布的宽高
 */
export const sizeChangeMitt = (val) => {
  eventEmitter.emit('sizeChange', val)
}

/**
 * 监听画布尺寸变化事件
 * @param {Function} callback - 当画布尺寸变化时调用的回调函数
 */
export const sizeChangeOnMitt = (callback) => {
  eventEmitter.on('sizeChange', callback)
}

/**
 * 触发获取画布中所有可活动元素组成的数组事件
 * @param {Array} val - 可活动元素数组
 */
export const layersMitt = (val) => {
  eventEmitter.emit('getLayers', val)
}

/**
 * 监听获取画布中所有可活动元素组成的数组事件
 * @param {Function} callback - 当获取到可活动元素数组时调用的回调函数
 */
export const layersOnMitt = (callback) => {
  eventEmitter.on('getLayers', callback)
}

/**
 * 触发元素标签页标签切换事件
 * @param {String} val - 标签名称
 */
export const tabChangeMitt = (val) => {
  eventEmitter.emit('tabChange', val)
}

/**
 * 监听元素标签页标签切换事件
 * @param {Function} callback - 当标签切换时调用的回调函数
 */
export const tabChangeOnMitt = (callback) => {
  eventEmitter.on('tabChange', callback)
}

/**
 * 监听元素标签页标签切换事件
 * @param {Function} callback - 当标签切换时调用的回调函数
 */
export const tabChangeOnceMitt = (callback) => {
  eventEmitter.once('tabChange', callback)
}

/**
 * 触发点击图标后的方法
 * @param {String} val - 方法名称
 */
export const iconClickMitt = (val) => {
  eventEmitter.emit('iconClick', val)
}

/**
 * 监听点击图标后的方法
 * @param {Function} callback - 当图标被点击时调用的回调函数
 */
export const iconClickOnMitt = (callback) => {
  eventEmitter.on('iconClick', callback)
}

/**
 * 触发画布创建完成后传递画布到各个组件的事件
 * @param {Object} val - 画布对象
 */
export const canvasMitt = (val) => {
  eventEmitter.emit('canvas', val)
}

/**
 * 监听画布创建完成后传递画布到各个组件的事件
 * @param {Function} callback - 当画布创建完成并传递时调用的回调函数
 */
export const canvasOnMitt = (callback) => {
  eventEmitter.on('canvas', callback)
}

/**
 * 画布颜色变换
 */
export const bgColorMitt = (val) => {
  eventEmitter.emit('bgColor', val)
}

/**
 * 画布颜色变换
 * @param {Function} callback - 当画布创建完成并传递时调用的回调函数
 */
export const bgColorOnMitt = (callback) => {
  eventEmitter.on('bgColor', callback)
}

/**
 * 暂未归类 下拉按钮里面的功能
 * @param {Object} val - 暂未归类
 */
export const selectBtMitt = (val) => {
  eventEmitter.emit('geometryStyle', val)
}

/**
 * 暂未归类 下拉按钮里面的功能
 * @param {Function} callback - 当画布创建完成并传递时调用的回调函数
 */
export const selectBtOnMitt = (callback) => {
  eventEmitter.on('geometryStyle', callback)
}

/**
 * 删除画布中的元素
 */
export const delObjMitt = () => {
  eventEmitter.emit('delObj')
}

/**
 * 暂未归类 下拉按钮里面的功能
 * @param {Function} callback - 当画布创建完成并传递时调用的回调函数
 */
export const delObjMittOnMitt = (callback) => {
  eventEmitter.on('delObj', callback)
}

export { eventEmitter }
