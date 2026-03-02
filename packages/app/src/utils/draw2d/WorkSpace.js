import { throttle } from 'lodash-es'
import FontFaceObserver from 'fontfaceobserver'
import DrawObjects from './DrawObjects'

import {
  bgColorOnMitt,
  sizeChangeMitt,
  stopLoadingTask,
  widthMitt
} from './Emitter'
import DraggingCanvas from './DraggingCanvas'
import ClipImage from './ClipImage'
import AlignObj from './AlignObj'
import DelHotKey from './DelHotKey'
import DraggingObjects from './DraggingObjects'
import Hotkeys from './HotKeys'
import ElementStyler from './ElementStyler'
import TextEditor from './TextEditor'
import HistoryUtil from './HistoryUtil'
import AligningGuidelines from './AligningGuidelines'
import MobileTouch from './MobileTouch'
import Hit from './Hit'
import SaveUtil from './SaveUtil'
import Sketchpad from './Sketchpad'
import WorkSpaceUtils from './WorkSpaceUtils'
import LoadCanvas from './LoadCanvas'
import RayCaster from './RayCaster'

class WorkSpace {
  static instance
  constructor(canvas) {
    if (WorkSpace.instance) {
      return WorkSpace.instance
    }
    WorkSpace.instance = this

    this.canvas = canvas
    this.workspace = null
    this.zoomRatio = 0.8
    this.option = {
      width: 90,
      height: 150
    }
    this.scale = 1
    this.init(this.option)

    this.drawObjects = new DrawObjects()
    this.draggingCanvas = new DraggingCanvas()
    this.clipImage = new ClipImage()
    this.alignObj = new AlignObj()
    this.delHotKey = new DelHotKey()
    this.draggingObjects = new DraggingObjects()
    this.hotKeys = new Hotkeys()
    this.elementStyle = new ElementStyler(fabric)
    this.textEditor = new TextEditor()
    this.historyUtil = new HistoryUtil()
    this.aligningGuidelines = new AligningGuidelines()
    this.mobileTouch = new MobileTouch()
    this.hit = new Hit()
    this.saveUtils = new SaveUtil()
    this.sketchPad = new Sketchpad()
    this.workSpaceUtils = new WorkSpaceUtils()
    this.loadCanvasUtils = new LoadCanvas()
    this.rayCasterUtils = new RayCaster()
  }

  init(option) {
    const workspaceEl = document.querySelector('#workspace')
    if (!workspaceEl) {
      throw new Error('画布丢失!')
    }
    this.workspaceEl = workspaceEl
    this.workspace = null
    this.option = option
    this._initBackground()
    this._initWorkspace()
    this._initResizeObserve()
    this._bindWheel()
    this.addCenterDashLine()
    this.setSize(90, 150)

    this.canvas.clearHistory()

    bgColorOnMitt((val) => {
      this.setWorkspaceBg(val)
    })
  }

  _initBackground() {
    this.canvas.setBackgroundImage('')
    this.canvas.setWidth(this.workspaceEl.offsetWidth)
    this.canvas.setHeight(this.workspaceEl.offsetHeight)
  }

  _initWorkspace() {
    const { width, height } = this.option
    const workspace = new fabric.Rect({
      fill: 'rgba(255,255,255,1)',
      width,
      height,
      id: 'workspace',
      padding: 0,
      stroke: 'rgba(255,255,255,1)',
      strokeWidth: 0,
      objectCaching: false,
      selectable: false,
      hasControls: false,
      left: 0,
      top: 0,
      hoverCursor: 'default'
    })
    this.canvas.add(workspace)
    this.canvas.renderAll()

    this.workspace = workspace
    this.auto()
  }

  async hookImportAfter() {
    return new Promise((resolve) => {
      const workspace = this.canvas
        .getObjects()
        .find((item) => item.id === 'workspace')

      if (workspace) {
        workspace.set({ selectable: false, hasControls: false, evented: false })
        if (workspace.width && workspace.height) {
          this.setSize(workspace.width, workspace.height)
        }
      }

      let canvasObjects = this.canvas.getObjects()
      let fontPromises = []

      canvasObjects.forEach((item, index) => {
        if (item.type === 'textbox' && item.fontFamily) {
          if (!document.fonts.check(`1em ${item.fontFamily}`)) {
            let font = new FontFaceObserver(item.fontFamily)
            let fontPromise = font
              .load(null, 15000)
              .then(() => {
                canvasObjects[index].set('fontFamily', item.fontFamily)
                canvasObjects[index].dirty = true
              })
              .catch((error) => console.error(error))
            fontPromises.push(fontPromise)
          }
        }
      })

      Promise.all(fontPromises).then(() => {
        this.canvas.renderAll()
        stopLoadingTask()
        resolve()
      })
    })
  }

  getWorkspace() {
    return this.canvas.getObjects().find((item) => item.id === 'workspace')
  }

  setCenterFromObject(obj) {
    const { canvas } = this
    const objCenter = obj.getCenterPoint()
    const viewportTransform = canvas.viewportTransform
    if (
      canvas.width === undefined ||
      canvas.height === undefined ||
      !viewportTransform
    )
      return
    viewportTransform[4] = canvas.width / 2 - objCenter.x * viewportTransform[0]
    viewportTransform[5] =
      canvas.height / 2 - objCenter.y * viewportTransform[3]
    canvas.setViewportTransform(viewportTransform)
    canvas.renderAll()
  }

  _initResizeObserve() {
    widthMitt()
    const resizeObserver = new ResizeObserver(
      throttle(() => {
        this.auto()
        widthMitt()
      }, 16)
    )
    this.resizeObserver = resizeObserver
    this.resizeObserver.observe(this.workspaceEl)
  }

  addCenterDashLine() {
    if (this.workspace.fill == 'rgba(255, 255, 255, 0)') {
      this.removeDashLine()
      return
    }
    this.removeDashLine()
    // 计算中心线的 Y 坐标
    const centerY = this.workspace.height / 2
    const baseStrokeWidth = 0.1
    const scaleFactor = 0.0008
    const strokeWidth = this.workspace.height * scaleFactor + baseStrokeWidth
    const dashArrayScale = strokeWidth / baseStrokeWidth
    const dashLength = 0.25 * dashArrayScale
    const gapLength = 0.25 * dashArrayScale
    const strokeDashArray = [dashLength, gapLength]

    // 创建中心虚线
    const dashLine = new fabric.Line(
      [0, centerY, this.workspace.width * 1.5, centerY],
      {
        stroke: '#909399',
        strokeWidth,
        id: 'centerLine',
        strokeDashArray
      }
    )

    // 添加虚线到画布
    this.canvas.add(dashLine)
    dashLine.set('selectable', false)
    dashLine.set('hasControls', false)
    dashLine.set('evented', false)

    // 渲染画布
    this.canvas.renderAll()
  }

  removeDashLine() {
    const obj = this.getObjectsById('centerLine')
    this.canvas.remove(obj)
  }

  getObjectsById(item) {
    const idSet = new Set(Array.isArray(item) ? item : [item])

    const objList = this.canvas.getObjects().filter((obj) => idSet.has(obj.id))

    return Array.isArray(item) ? objList : objList[0] || null
  }

  setSize(width, height) {
    this.scale = 1
    const MEDIUM_QUALITY_WIDTH = 1200
    const MEDIUM_QUALITY_HEIGHT = 800

    this.actualWidth = width
    this.actualHeight = height

    if (width < MEDIUM_QUALITY_WIDTH && height < MEDIUM_QUALITY_HEIGHT) {
      const widthRatio = MEDIUM_QUALITY_WIDTH / width
      const heightRatio = MEDIUM_QUALITY_HEIGHT / height

      // 优先选择需要放大比例较小的值（避免过度放大）
      this.scale = Math.min(widthRatio, heightRatio)

      // 调整后的宽高，保持宽高比一致
      this.actualWidth = Math.floor(width * this.scale)
      this.actualHeight = Math.floor(height * this.scale)
    }

    // 通知尺寸变化，记录原尺寸信息
    sizeChangeMitt({
      width: width,
      height: height,
      scale: this.scale,
      actualWidth: this.actualWidth,
      actualHeight: this.actualHeight
    })

    // 初始化背景
    this._initBackground()

    // 查找工作区对象并调整其尺寸
    this.workspace = this.canvas
      .getObjects()
      .find((item) => item.id === 'workspace')

    if (this.workspace) {
      this.workspace.set('width', this.actualWidth)
      this.workspace.set('height', this.actualHeight)
    }

    this.addCenterDashLine()
    this.auto()
  }

  setZoomAuto(scale, cb) {
    const { workspaceEl } = this
    const width = workspaceEl.offsetWidth
    const height = workspaceEl.offsetHeight
    this.canvas.setWidth(width)
    this.canvas.setHeight(height)
    const center = this.canvas.getCenter()
    this.canvas.setViewportTransform(fabric.iMatrix.concat())
    this.canvas.zoomToPoint(new fabric.Point(center.left, center.top), scale)

    if (this.workspace) {
      this.setCenterFromObject(this.workspace)
      this.workspace.clone((cloned) => {
        this.canvas.clipPath = cloned
        this.canvas.requestRenderAll()
      })
    }
    fabric.Object.prototype.objectCaching = false
    if (cb) cb(this.workspace.left, this.workspace.top)
  }

  _getScale() {
    return fabric.util.findScaleToFit(this.getWorkspace(), {
      width: this.workspaceEl.offsetWidth,
      height: this.workspaceEl.offsetHeight
    })
  }

  auto() {
    const scale = this._getScale()
    this.setZoomAuto(scale * this.zoomRatio)
  }

  setWorkspaceBg(color) {
    if (!this.workspace) {
      this.workspace = this.getWorkspace()
    }
    this.workspace.set('fill', color)
    this.workspace.set('stroke', color)
    this.canvas.renderAll()
  }

  _bindWheel() {
    let lastZoomTime = 0 // 记录上一次缩放的时间
    const zoomInterval = 1000 / 120 // 每秒 120 帧，计算出每帧的时间间隔（毫秒）

    this.canvas.on('mouse:wheel', (opt) => {
      const currentTime = Date.now() // 获取当前时间
      if (currentTime - lastZoomTime < zoomInterval) {
        return // 如果距离上次缩放的时间小于间隔，则返回，不执行缩放
      }
      lastZoomTime = currentTime // 更新上一次缩放的时间

      const delta = opt.e.deltaY
      let zoom = this.canvas.getZoom()
      zoom *= 0.999 ** delta

      // 限制缩放范围
      if (zoom > 100) zoom = 100
      if (zoom < 0.01) zoom = 0.01

      const center = this.canvas.getCenter()
      this.canvas.zoomToPoint(new fabric.Point(center.left, center.top), zoom)

      opt.e.preventDefault()
      opt.e.stopPropagation()
    })
  }

  big() {
    let zoomRatio = this.canvas.getZoom()
    zoomRatio += 0.05
    const center = this.canvas.getCenter()
    this.canvas.zoomToPoint(
      new fabric.Point(center.left, center.top),
      zoomRatio
    )
  }

  small() {
    let zoomRatio = this.canvas.getZoom()
    zoomRatio -= 0.05
    const center = this.canvas.getCenter()
    this.canvas.zoomToPoint(
      new fabric.Point(center.left, center.top),
      zoomRatio < 0 ? 0.01 : zoomRatio
    )
  }

  one() {
    this.setZoomAuto(1 * this.zoomRatio)
    this.canvas.requestRenderAll()
  }

  clear() {
    this.canvas.getObjects().forEach((obj) => {
      if (obj.id !== 'workspace') {
        this.canvas.remove(obj)
      }
    })
    this.setWorkspaceBg('rgba(255, 255, 255, 1)')
    this.canvas.discardActiveObject()
    this.canvas.renderAll()
  }

  getWorkspaceSize() {
    return {
      width: this.actualWidth,
      height: this.actualHeight
    }
  }

  destroy() {
    this.resizeObserver.disconnect()
    this.canvas.off()
    console.log('pluginDestroy')
  }
}
export default WorkSpace
