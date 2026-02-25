/**
 * 画布历史操作记录工具类，包括事件绑定
 * 1. undo 撤销 ctrl+z
 * 2. redo 重做 ctrl+y
 */
import '@/utils/draw2d/Fabric-history.js'
import eventEmitter from '@/utils/draw2d/EventEmitter.js'
import WorkSpace from './WorkSpace'

export default class HistoryUtil {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas

    fabric.Canvas.prototype._historyNext = () => {
      return this.getJson()
    }
    this._init()
    this._bindHotkeys()
  }

  _init() {
    this.canvas.on('history:append', () => {
      this.historyUpdate()
    })

    // window.addEventListener('beforeunload', (e) => {
    //   if (this.canvas.historyUndo.length > 0) {
    //     ;(e || window.event).returnValue = '确认离开'
    //   }
    // })
  }

  historyUpdate() {}

  // 导入模板之后，清理 History 缓存
  hookImportAfter() {
    this.canvas.clearHistory()
    this.historyUpdate()
    return Promise.resolve()
  }

  undo() {
    this.canvas.undo()
    this.historyUpdate()
  }

  redo() {
    this.canvas.redo()
    this.historyUpdate()
  }

  _bindHotkeys() {
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') {
          this.undo()
          e.preventDefault()
        } else if (e.key === 'y') {
          this.redo()
          e.preventDefault()
        }
      }
    })
  }

  getJson() {
    const keys = this.getExtensionKey()
    return this.canvas.toJSON(keys)
  }

  getExtensionKey() {
    return [
      'id',
      'gradientAngle',
      'selectable',
      'hasControls',
      'linkData',
      'editable',
      'extensionType',
      'extension'
    ]
  }
}
