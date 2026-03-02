import { delObjMittOnMitt } from './Emitter'
import WorkSpace from './WorkSpace'

/**
 * 给画布绑定删除元素的键盘事件
 */
export default class DelHotKey {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas
    // 初始化标志位
    if (!DelHotKey.keyDownListenerAdded) {
      this.initEventListeners()
      DelHotKey.keyDownListenerAdded = true // 设置标志位为true
    }
  }

  /**
   * 初始化事件监听器
   */
  initEventListeners() {
    document.addEventListener('keydown', (e) => this.handleKeyDown(e))
    delObjMittOnMitt(this.handleDelete.bind(this))
  }

  /**
   * 移除事件监听器
   */
  static removeEventListeners() {
    if (DelHotKey.keyDownListenerAdded) {
      document.removeEventListener('keydown', (e) => this.handleKeyDown(e))
      DelHotKey.keyDownListenerAdded = false // 重置标志位
    }
  }

  /**
   * 处理键盘按键事件
   * 删除选中项
   * @param {KeyboardEvent} e - 键盘事件对象
   */
  handleKeyDown(e) {
    if (!this.canvas) return

    const activeObject = this.canvas.getActiveObject()

    if (
      e.key === 'Backspace' &&
      activeObject &&
      !this.isEditingText(activeObject)
    ) {
      this.canvas.remove(activeObject)
      if (activeObject._objects) {
        activeObject._objects.forEach((obj) => this.canvas.remove(obj))
      }
      this.canvas.discardActiveObject().renderAll()
    }
  }

  handleDelete() {
    const activeObject = this.canvas.getActiveObject()
    if (activeObject && !this.isEditingText(activeObject)) {
      this.canvas.remove(activeObject)
      if (activeObject._objects) {
        activeObject._objects.forEach((obj) => this.canvas.remove(obj))
      }
      this.canvas.discardActiveObject().renderAll()
    }
  }

  /**
   * 判断对象是否处于文本编辑状态
   * @param {fabric.Object} obj - Fabric对象
   * @return {boolean} true:正在编辑, false:未编辑
   */
  isEditingText(obj) {
    return obj && obj.isEditing
  }

  clearCanvas() {
    this.canvas.clear()
  }
}
