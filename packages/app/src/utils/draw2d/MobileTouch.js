import { debounce } from 'lodash-es'
import WorkSpace from './WorkSpace'

export const MIN_ZOOM = 0.03
export const MAX_ZOOM = 50

/**
 * 移动端双指操作控制画布的工具类
 * 1.双指缩放
 * 2.双指缩放
 */
export default class MobileTouch {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas
    this.isTwoTouch = false
    this.isDragging = false
    this.startDistance = 1
    this.startX = 0
    this.startY = 0
    this.startScale = 1
    this.lastPan = undefined

    this.initTouchEvent()
  }

  initTouchEvent() {
    const canvas = this.canvas?.upperCanvasEl
    if (canvas) {
      canvas.addEventListener('touchstart', this.touchStartHandle, {
        passive: false
      })
      canvas.addEventListener('touchmove', this.touchMoveHandle, {
        passive: false
      })
      canvas.addEventListener('touchend', this.touchEndHandle, {
        passive: false
      })
    }
  }

  removeTouchEvent() {
    const canvas = this.canvas?.upperCanvasEl
    if (canvas) {
      canvas.removeEventListener('touchstart', this.touchStartHandle)
      canvas.removeEventListener('touchmove', this.touchMoveHandle)
      canvas.removeEventListener('touchend', this.touchEndHandle)
    }
  }

  touchStartHandle = (e) => {
    e.preventDefault()
    const canvas = this.canvas
    if (!canvas) return
    const touches = e.touches

    if (touches.length === 2) {
      canvas.isDrawingMode = true
      this.isTwoTouch = true
      const touch1 = touches[0]
      const touch2 = touches[1]
      this.startDistance = Math.hypot(
        touch2.pageX - touch1.pageX,
        touch2.pageY - touch1.pageY
      )

      this.startX = (touch1.pageX + touch2.pageX) / 2
      this.startY = (touch1.pageY + touch2.pageY) / 2
      this.startScale = canvas.getZoom()
    }
  }

  touchMoveHandle = (e) => {
    e.preventDefault()

    const canvas = this.canvas
    if (!canvas) return
    const touches = e.touches

    if (touches.length === 2) {
      const touch1 = touches[0]
      const touch2 = touches[1]

      const currentDistance = Math.hypot(
        touch2.pageX - touch1.pageX,
        touch2.pageY - touch1.pageY
      )

      const x = (touch1.pageX + touch2.pageX) / 2
      const y = (touch1.pageY + touch2.pageY) / 2

      // Calculate zoom
      let zoom = this.startScale * (currentDistance / this.startDistance)
      zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom))

      canvas.zoomToPoint(new fabric.Point(this.startX, this.startY), zoom)

      // Calculate drag distance
      const currentPan = new fabric.Point(x - this.startX, y - this.startY)

      // Move canvas
      if (!this.isDragging) {
        this.isDragging = true
        this.lastPan = currentPan
      } else if (this.lastPan) {
        canvas.relativePan(
          new fabric.Point(
            currentPan.x - this.lastPan.x,
            currentPan.y - this.lastPan.y
          )
        )
        this.lastPan = currentPan
        this.saveTransform()
      }
    }
  }

  touchEndHandle = (e) => {
    this.isDragging = false
    this.canvas.isDrawingMode = false
    if (this.isTwoTouch && e.touches.length === 0) {
      this.isTwoTouch = false
    }
  }

  saveTransform = debounce(() => {
    const transform = this.canvas?.viewportTransform
    if (transform) {
      this.canvas?.requestRenderAll()
    }
  }, 500)
}
