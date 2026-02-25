import { throttle } from 'lodash-es'
import WorkSpace from './WorkSpace'

/**
 * updateIntersect：物体交集检测工具
 */
export default class Hit {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas
  }

  handleObjectMoving = (options) => {
    let isColliding = false // 初始化碰撞状态为 false
    options.target.setCoords() // 更新目标对象的坐标

    // 遍历画布上所有对象
    this.canvas.forEachObject(function (obj) {
      // 排除当前正在移动的对象和工作区对象
      if (obj === options.target) return
      if (
        obj.id == 'workspace' ||
        obj.id == 'centerLine' ||
        obj.id == 'centerLineText'
      )
        return

      // 检查是否与当前对象发生碰撞
      if (options.target.intersectsWithObject(obj)) {
        isColliding = true // 如果发生碰撞，将 isColliding 设为 true
      }
    })

    // 根据是否发生碰撞来设置目标对象的边框颜色
    options.target.set({
      borderColor: isColliding ? '#e11d48' : '#1485ff', // 红色表示碰撞，蓝色表示未碰撞
      cornerColor: isColliding ? '#e11d48' : '#1485ff'
    })

    // 请求重新渲染画布
    this.canvas.requestRenderAll()
  }

  // 更新交集检测的主方法
  updateIntersect = (e) => {
    const throttledHandleObjectMoving = throttle(handleObjectMoving, 100)
    if (e) {
      // 绑定对象移动事件
      this.canvas.on({
        'object:moving': throttledHandleObjectMoving,
        'object:scaling': throttledHandleObjectMoving,
        'object:rotating': throttledHandleObjectMoving
      })
    } else {
      // 解绑对象移动事件
      this.canvas.off({
        'object:moving': throttledHandleObjectMoving,
        'object:scaling': throttledHandleObjectMoving,
        'object:rotating': throttledHandleObjectMoving
      })
    }
  }
}
