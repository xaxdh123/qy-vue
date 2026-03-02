import WorkSpace from './WorkSpace'
import { stopLoadingTask } from '@/utils/draw2d/Emitter.js'
import { ratioObjCanvas } from './FullyObjCanvas'

/**
 * 画布工具类
 * 1.双指缩放
 * 2.双指缩放
 */
export default class WorkSpaceUtils {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas
  }

  async setWorkSpaceBackMaterial(path) {
    fabric.Image.fromURL(
      path,
      (img) => {
        img.originName = '图片'
        img.objectCaching = false
        img.selectable = false
        img.hasControls = false
        this.canvas.add(img)
        ratioObjCanvas('w', img)
        this.canvas.requestRenderAll()
        this.workspace.sketchPad.getLayers()
        stopLoadingTask()
      },
      { crossOrigin: 'anonymous' }
    )
  }

  // 让画布内所有内容居中
  setObjectExitWorkspaceCenter() {
    const { width: canvasWidth, height: canvasHeight } =
      this.workspace.getWorkspaceSize()

    // 获取所有非特殊对象（排除画布背景等无关对象）
    const objects = this.canvas
      .getObjects()
      .filter((obj) => obj.id !== 'workspace' && obj.id !== 'centerLine')

    if (objects.length === 0) return // 如果没有有效对象，直接返回

    // 计算所有对象的包围盒范围
    const boundingBox = objects.reduce(
      (acc, obj) => {
        const { left, top, width, height } = obj.getBoundingRect(true) // 获取对象的包围盒
        acc.minX = Math.min(acc.minX, left)
        acc.minY = Math.min(acc.minY, top)
        acc.maxX = Math.max(acc.maxX, left + width)
        acc.maxY = Math.max(acc.maxY, top + height)
        return acc
      },
      { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
    )

    const contentWidth = boundingBox.maxX - boundingBox.minX
    const contentHeight = boundingBox.maxY - boundingBox.minY

    // 计算内容中心点和画布中心点
    const contentCenterX = boundingBox.minX + contentWidth / 2
    const contentCenterY = boundingBox.minY + contentHeight / 2
    const canvasCenterX = canvasWidth / 2
    const canvasCenterY = canvasHeight / 2

    // 计算偏移量
    const offsetX = canvasCenterX - contentCenterX
    const offsetY = canvasCenterY - contentCenterY

    // 平移所有对象
    objects.forEach((obj) => {
      obj.set({
        left: obj.left + offsetX,
        top: obj.top + offsetY,
        selectable: false,
        hasControls: false,
        objectCaching: false,
        stroke: obj.stroke ? obj.stroke : 'rgba(0,0,0,1)',
        fill: 'rgba(0,0,0,0)',
        dirty: true
      })
      obj.setCoords()
      obj.dirty = true
    })
    this.canvas.requestRenderAll()

    this.selectAllObjects()
    this.canvas.discardActiveObject()
    this.canvas.requestRenderAll()
  }

  findBiggestObject() {
    const objects = this.canvas.getObjects()
    let biggestObject
    let max = 0
    objects
      .filter((obj) => obj.id !== 'workspace')
      .forEach((obj) => {
        if (obj.getScaledWidth() * obj.getScaledHeight() > max) {
          max = obj.getScaledWidth() * obj.getScaledHeight()
          biggestObject = obj
        }
      })

    if (!biggestObject) return
    let biggestSize = {
      width: biggestObject.getScaledWidth(),
      height: biggestObject.getScaledHeight()
    }
    return biggestSize
  }

  /**
   * 获取画布内有效元素的边缘尺寸
   */
  getWorkspaceObjsTotalSize(objs = []) {
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity

    objs.forEach((obj) => {
      if (obj.id === 'workspace' || obj.id === 'centerLine') {
        return
      }

      // 获取对象的边界框
      const boundingBox = obj.getBoundingRect()

      // 更新边界
      minX = Math.min(minX, boundingBox.left)
      minY = Math.min(minY, boundingBox.top)
      maxX = Math.max(maxX, boundingBox.left + boundingBox.width)
      maxY = Math.max(maxY, boundingBox.top + boundingBox.height)
    })

    // 计算总尺寸
    const totalWidth = maxX - minX
    const totalHeight = maxY - minY

    // const scale = this.workspace.scale

    // 返回尺寸和边界信息
    return {
      width: totalWidth,
      height: totalHeight,
      left: minX,
      top: minY,
      right: maxX,
      bottom: maxY
    }
  }

  selectAllObjects() {
    const objects = this.canvas
      .getObjects()
      .filter((obj) => obj.id !== 'workspace') // 过滤不需要选中的对象
    if (objects.length === 0) return // 如果没有对象，直接返回

    const selection = new fabric.ActiveSelection(objects, {
      canvas: this.canvas
    })
    this.canvas.setActiveObject(selection) // 设置为当前激活对象
    this.canvas.requestRenderAll() // 强制更新画布
  }
}
