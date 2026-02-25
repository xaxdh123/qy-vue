import WorkSpace from './WorkSpace'

/**
 * 移动画布的工具
 */
export default class DraggingCanvas {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas
    this.dragMode = false
    this.init()
  }

  init() {
    this._initDragging()
    this._bindingHotkeys()
  }

  startDragging() {
    console.log('开始移动')
    this.dragMode = true
    this.canvas.defaultCursor = 'grab'
    this.canvas.renderAll()
  }

  endDragging() {
    this.dragMode = false
    this.canvas.defaultCursor = 'default'
    this.canvas.isDragging = false
    this.canvas.renderAll()
  }

  _initDragging() {
    const This = this

    this.canvas.on('mouse:down', function (opt) {
      const evt = opt.e
      if (evt.altKey || This.dragMode) {
        This.canvas.defaultCursor = 'grabbing'
        This.canvas.discardActiveObject()
        This._setDragging()
        this.selection = false
        this.isDragging = true
        this.lastPosX = evt.clientX
        this.lastPosY = evt.clientY
        this.requestRenderAll()
      }
    })

    this.canvas.on('mouse:move', function (opt) {
      if (this.isDragging) {
        This.canvas.discardActiveObject()
        This.canvas.defaultCursor = 'grabbing'
        const { e } = opt
        if (!this.viewportTransform) return
        const vpt = this.viewportTransform
        vpt[4] += e.clientX - this.lastPosX
        vpt[5] += e.clientY - this.lastPosY
        this.lastPosX = e.clientX
        this.lastPosY = e.clientY
        this.requestRenderAll()
      }
    })

    this.canvas.on('mouse:up', function () {
      if (!this.viewportTransform) return
      this.setViewportTransform(this.viewportTransform)
      this.isDragging = false
      this.selection = true
      this.getObjects().forEach((obj) => {
        if (obj.id !== 'workspace' && obj.hasControls) {
          obj.selectable = true
        }
      })
      This.canvas.defaultCursor = 'default'
      this.requestRenderAll()
    })
  }

  _setDragging() {
    this.canvas.selection = false
    this.canvas.defaultCursor = 'grab'
    this.canvas.getObjects().forEach((obj) => {
      obj.selectable = false
    })
    this.canvas.requestRenderAll()
  }

  destroy() {
    console.log('pluginDestroy')
    this._removeHotkeys()
  }

  _bindingHotkeys() {
    document.addEventListener('keydown', this._handleKeydown.bind(this))
    document.addEventListener('keyup', this._handleKeyup.bind(this))
  }

  _removeHotkeys() {
    document.removeEventListener('keydown', this._handleKeydown.bind(this))
    document.removeEventListener('keyup', this._handleKeyup.bind(this))
  }

  _handleKeydown(e) {
    if (e.code === 'Space') {
      if (!this.dragMode) {
        this.startDragging()
      }
    }
  }

  _handleKeyup(e) {
    if (e.code === 'Space') {
      this.endDragging()
    }
  }
}
