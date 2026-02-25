import WorkSpace from './WorkSpace'

/**
 * RayCaster SVG检测类 鼠标浮动检测类
 */
export default class RayCaster {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas
    this.hoveredObject = null
    this.clickedObject = null
    this.originalFill = null // 记录原始颜色
    this.lastHoveredObject = null // 记录上一次悬浮的对象
    this.init()
  }

  init() {
    this.addMouseMoveListener()
    this.addMouseUpListener()
  }

  // 处理鼠标悬浮对象更新的逻辑
  handleHoveredObjectUpdate() {
    if (this.hoveredObject !== this.lastHoveredObject) {
      this.resetLastHoveredObject()

      if (this.hoveredObject) {
        this.highlightHoveredObject()
      } else {
        console.log('No object hovered.')
      }

      this.lastHoveredObject = this.hoveredObject
      this.canvas.requestRenderAll()
    }
  }

  // 重置上一个悬浮对象的高亮颜色
  resetLastHoveredObject() {
    if (this.lastHoveredObject && this.originalFill !== null) {
      this.lastHoveredObject.set('stroke', this.originalFill)
      this.lastHoveredObject.set('strokeWidth', this.originalStrokeWidth)
      this.originalFill = null // 清空记录
    }
  }

  // 高亮当前悬浮对象
  highlightHoveredObject() {
    if (this.hoveredObject.id === 'workspace') {
      this.hoveredObject = null
      this.clickedObject = null
      return
    }

    this.originalFill = this.hoveredObject.stroke // 记录原始颜色
    this.originalStrokeWidth = this.hoveredObject.strokeWidth // 记录原始颜色

    this.hoveredObject.set('stroke', 'rgba(99, 154, 79, 1)') // 设置高亮颜色
    this.hoveredObject.set('strokeWidth', this.originalStrokeWidth * 3) // 设置高亮颜色
  }

  // 添加鼠标移动事件监听
  addMouseMoveListener() {
    this.mouseMoveHandler = (e) => {
      this.hoveredObject = this.canvas.findTarget(e.e, true)
      this.handleHoveredObjectUpdate()
    }

    this.canvas.on('mouse:move', this.mouseMoveHandler)
  }

  // 添加鼠标点击事件监听
  addMouseUpListener() {
    this.mouseUpHandler = (e) => {
      if (this.hoveredObject) {
        this.clickedObject = this.hoveredObject
        // console.log('Clicked object:', this.clickedObject)
      }
    }

    this.canvas.on('mouse:up', this.mouseUpHandler)
  }

  // 移除事件监听器
  removeListener() {
    if (this.mouseMoveHandler) {
      this.canvas.off('mouse:move', this.mouseMoveHandler)
      console.log('Mouse move listener removed.')
    }

    if (this.mouseUpHandler) {
      this.canvas.off('mouse:up', this.mouseUpHandler)
      console.log('Mouse up listener removed.')
    }
  }
}
