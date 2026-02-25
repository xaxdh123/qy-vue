import { selectBtOnMitt } from '@/utils/draw2d/Emitter.js'
import WorkSpace from './WorkSpace'

/**
 * 单个对象的对齐方式工具
 * @param {fabric.Canvas} canvas
 *
 */
export default class AlignObj {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas

    this.addEmitHandler()
  }

  // 垂直水平居中
  center(workspace, object) {
    const center = workspace.getCenterPoint()
    return this.canvas._centerObject(object, center)
  }

  // 垂直居中
  centerV(workspace, object) {
    return this.canvas._centerObject(
      object,
      new fabric.Point(object.getCenterPoint().x, workspace.getCenterPoint().y)
    )
  }

  // 水平居中
  centerH(workspace, object) {
    return this.canvas._centerObject(
      object,
      new fabric.Point(workspace.getCenterPoint().x, object.getCenterPoint().y)
    )
  }

  // 左对齐
  left(workspace, object) {
    object.set({
      left: workspace.left
    })
    object.setCoords()
  }

  // 右对齐
  right(workspace, object) {
    object.set({
      left: workspace.left + workspace.width - object.getScaledWidth()
    })
    object.setCoords()
  }

  // 顶对齐
  top(workspace, object) {
    object.set({
      top: workspace.top
    })
    object.setCoords()
  }

  // 底对齐
  bottom(workspace, object) {
    object.set({
      top: workspace.top + workspace.height - object.getScaledHeight()
    })
    object.setCoords()
  }

  position(name) {
    const alignType = [
      'centerH',
      'center',
      'centerV',
      'left',
      'right',
      'top',
      'bottom'
    ]
    const activeObject = this.canvas.getActiveObject()
    if (alignType.includes(name) && activeObject) {
      console.log(name)
      const defaultWorkspace = this.canvas
        .getObjects()
        .find((item) => item.id === 'workspace')
      if (defaultWorkspace) {
        this[name](defaultWorkspace, activeObject)
      }
      this.canvas.requestRenderAll()
    }
  }

  addEmitHandler() {
    selectBtOnMitt((val) => {
      const { value, type } = val
      if (type !== 'align') return
      switch (value) {
        case 'left':
          this.position('left')
          break
        case 'top':
          this.position('top')
          break
        case 'right':
          this.position('right')
          break
        case 'bottom':
          this.position('bottom')
          break
        case 'horizontalCenter':
          this.position('centerH')
          break
        case 'verticalCenter':
          this.position('centerV')
          break
        default:
          break
      }
      this.canvas.requestRenderAll()
    })
  }

  destroy() {
    console.log('pluginDestroy')
  }
}
