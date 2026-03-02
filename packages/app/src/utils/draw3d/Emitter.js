import eventEmitter from './EventEmitter'

/**
 * 贴图变化
 * @param {String} val - 贴图dataURL
 */
export const materialChangeMitt = (val) => {
  eventEmitter.emit('materialChange', val)
}

/**
 * 贴图变化
 * @param {Function} callback - 当屏幕宽度变化时调用的回调函数
 */
export const materialChangeOnMitt = (callback) => {
  eventEmitter.on('materialChange', callback)
}

/**
 * 触发3D模型加载完成事件
 * @param {Array} val - 3D模型的mesh数组
 */
export const modelLoadMitt = (val) => {
  eventEmitter.emit('modelLoad', val)
}

/**
 * 监听3D模型加载完成事件
 * @param {Function} callback - 当3D模型加载完成时调用的回调函数
 */
export const modelLoadOnMitt = (callback) => {
  eventEmitter.on('modelLoad', callback)
}

/**
 * 触发3D模型切换到某一个模块 Tab标签页
 * @param {Array} val -
 */
export const tabChange3DMitt = (val) => {
  eventEmitter.emit('tabChange3D', val)
}

/**
 * 触发3D模型切换到某一个模块 Tab标签页
 * @param {Function} callback - 当3D模型加载完成时调用的回调函数
 */
export const tabChange3DOnMitt = (callback) => {
  eventEmitter.on('tabChange3D', callback)
}

/**
 * 场景颜色变化
 * @param {Array} val - 3D模型的mesh数组
 */
export const sceneColorMitt = (val) => {
  eventEmitter.emit('sceneColor', val)
}

/**
 * 场景颜色变化
 * @param {Function} callback - 当3D模型加载完成时调用的回调函数
 */
export const sceneColorOnMitt = (callback) => {
  eventEmitter.on('sceneColor', callback)
}

/**
 * 面颜色变化
 * @param {Array} val - 3D模型的mesh数组
 */
export const meshColorMitt = (val) => {
  eventEmitter.emit('meshColor', val)
}

/**
 * 面颜色变化
 * @param {Function} callback - 当3D模型加载完成时调用的回调函数
 */
export const meshColorOnMitt = (callback) => {
  eventEmitter.on('meshColor', callback)
}

/**
 * 是否正在拖拽 3D
 * @param {Boolean} val
 */
export const isDraggingMitt = (val) => {
  eventEmitter.emit('isDragging', val)
}

/**
 * 是否正在拖拽 3D
 * @param {Function} callback
 */
export const isDraggingOnMitt = (callback) => {
  eventEmitter.on('isDragging', callback)
}

/**
 * 标记当前选中的面
 * @param {Array} val -当前选中Mesh
 */
export const selectedMeshMitt = (val) => {
  eventEmitter.emit('selectedMesh', val)
}

/**
 * 标记当前选中的面
 * @param {Function} callback -
 */
export const selectedMeshOnMitt = (callback) => {
  eventEmitter.on('selectedMesh', callback)
}

/**
 * 标记当前选中的面
 * @param {Array} val -当前选中Mesh
 */
export const selectedMeshTo2DCanvasMitt = (val) => {
  eventEmitter.emit('selectedMeshTo2DCanvas', val)
}

/**
 * 标记当前选中的面
 * @param {Function} callback -
 */
export const selectedMeshTo2DCanvasOnMitt = (callback) => {
  eventEmitter.on('selectedMeshTo2DCanvas', callback)
}

/**
 * 3D类实体
 * @param {} val -3D类实体
 */
export const getCanvas3DInstanceMitt = (val) => {
  eventEmitter.emit('getCanvas3DInstance', val)
}

/**
 * 3D类实体
 * @param {Function}
 */
export const getCanvas3DInstanceOnMitt = (callback) => {
  eventEmitter.on('getCanvas3DInstance', callback)
}

/**
 * 3D类实体
 * @param {} val -3D类实体
 */
export const modelIsOpeningMitt = (val) => {
  eventEmitter.emit('modelIsOpening', val)
}

/**
 * 3D类实体
 * @param {Function}
 */
export const modelIsOpeningOnMitt = (callback) => {
  eventEmitter.on('modelIsOpening', callback)
}

/**
 * 3D类实体
 * @param {} val -3D类实体
 */
export const animationIsFinishedMitt = (val) => {
  eventEmitter.emit('animationIsFinished', val)
}

/**
 * 3D类实体
 * @param {Function}
 */
export const animationIsFinishedOnMitt = (callback) => {
  eventEmitter.on('animationIsFinished', callback)
}

export { eventEmitter }
