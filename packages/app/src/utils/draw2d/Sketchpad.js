/**
 * 画布图层工具类
 */
import { layersMitt, selectBtOnMitt } from './Emitter'
import WorkSpace from './WorkSpace'

export default class Sketchpad {
  constructor() {
    this.workspace = new WorkSpace()
    this.fabricCanvas = this.workspace.canvas
    this.layerList = []

    selectBtOnMitt((val) => {
      const { value, type } = val
      if (type == 'layers') {
        this[value]()
      }
      this.fabricCanvas.requestRenderAll()
      this.getLayers()
    })
  }

  /**
   * 获取所有图层
   */
  getLayers() {
    this.layerList = this.fabricCanvas
      .getObjects()
      .filter((item) => item.selectable || item.isEditing)

    this.layerList.forEach((item, index) => {
      // 设置图层的名称
      item.name = `${this.getTypeChinese(item.type)}${index + 1}`

      // 确保阴影、透明度和描边存在
      item.set({
        shadow: item.shadow || {
          blur: 0,
          color: '#FFFFFF',
          offsetX: 0,
          offsetY: 0
        },
        opacityNumber: item.opacityNumber ?? 100,
        stroke: item.stroke || 'rgba(0, 0, 0, 1)'
      })

      // 如果是图片类型，确保 imageStrokeWidth 和 originSrc 存在
      if (item.type === 'image') {
        item.imageStrokeWidth = item.imageStrokeWidth ?? 0
        item.imageStroke = item.imageStroke ?? 'rgba(0, 0, 0, 1)'
        item.originSrc = item.originSrc ?? item.getSrc()
      }

      // 如果不能选中，启用边框和控件，但禁止选中
      if (!item.selectable) {
        item.hasBorders = true
        item.hasControls = true
        item.selectable = true
      }
    })
    layersMitt(this.layerList)
  }

  getTypeChinese(type) {
    switch (type) {
      case 'rect':
        return '矩形'
      case 'circle':
        return '圆形'
      case 'triangle':
        return '三角形'
      case 'image':
        return '图片'
      case 'i-text':
        return '文本'
      case 'textbox':
        return '文本'
      default:
        return '图层'
    }
  }

  /**
   * 获取当前层级
   */
  getSelectedObjectLayerIndex() {
    // 获取当前选中的对象
    let activeObject = this.fabricCanvas.getActiveObject()

    if (!activeObject) {
      return
    }

    // 获取画布中所有对象
    let objects = this.fabricCanvas.getObjects()

    // 找到选中对象在数组中的索引位置
    let selectedIndex = objects.indexOf(activeObject)

    // 返回选中对象的层级索引
    return selectedIndex
  }

  /**
   * 下移一层
   */
  moveToDown() {
    if (this.getSelectedObjectLayerIndex() == 3) {
      return
    }
    this.fabricCanvas.sendBackwards(this.fabricCanvas.getActiveObject())
  }

  /**
   * 上移一层
   */
  moveToUp() {
    this.fabricCanvas.bringForward(this.fabricCanvas.getActiveObject())
  }

  /**
   * 移到最底层
   */
  moveToBottom() {
    // this.fabricCanvas.sendToBack(this.fabricCanvas.getActiveObject())
    this.fabricCanvas.moveTo(this.fabricCanvas.getActiveObject(), 3)
  }

  /**
   * 移到最顶层
   */
  moveToTop() {
    this.fabricCanvas.bringToFront(this.fabricCanvas.getActiveObject())
  }

  /**
   * 隐藏图层
   */
  hideLayers() {
    this.fabricCanvas.getActiveObject().set('opacity', 0).setCoords()
    this.fabricCanvas.requestRenderAll()
  }

  /**
   * 打开图层
   */
  openLayers() {
    this.fabricCanvas.getActiveObject().set('opacity', 1).setCoords()
    this.fabricCanvas.requestRenderAll()
  }

  /**
   * 水平翻转
   * setCoords 更新坐标，
   * fabricCanvas.getActiveObject().setCoords();
   */
  flipHorizontal() {
    this.fabricCanvas
      .getActiveObject()
      .set('flipX', !this.fabricCanvas.getActiveObject().flipX)
      .setCoords()
    this.fabricCanvas.requestRenderAll()
  }

  /**
   * 垂直翻转
   */
  flipVertical() {
    this.fabricCanvas
      .getActiveObject()
      .set('flipY', !this.fabricCanvas.getActiveObject().flipY)
      .setCoords()
    this.fabricCanvas.requestRenderAll()
  }

  /**
   * 合并图层
   */
  mergeLayers() {
    // 组合元素
    const activeObj = this.fabricCanvas.getActiveObject()
    if (!activeObj) return
    const activegroup = activeObj.toGroup()
    const objectsInGroup = activegroup.getObjects()
    activegroup.clone((newgroup) => {
      newgroup.set({
        shadow: {
          color: '#FFFFFF',
          blur: 0,
          offsetX: 0,
          offsetY: 0
        }
      })
      this.fabricCanvas.remove(activegroup)
      objectsInGroup.forEach((object) => {
        this.fabricCanvas.remove(object)
      })
      this.fabricCanvas.add(newgroup)
      this.fabricCanvas.setActiveObject(newgroup)
    })
  }

  /**
   * 拆分图层
   */
  splitLayers() {
    const activeObject = this.fabricCanvas.getActiveObject()
    if (!activeObject) return
    // 先获取当前选中的对象，然后打散
    activeObject.toActiveSelection()
    this.fabricCanvas.discardActiveObject().renderAll()
  }

  /**
   * 锁定图层
   */
  lockLayers() {}

  /**
   * 解锁图层
   */
  lockLayers() {}
}
