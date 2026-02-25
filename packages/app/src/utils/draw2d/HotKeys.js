/**
 * 给画布绑定一些快捷键
 * 1.Ctrl+CV 拷贝粘贴
 * 2.上下左右方向键移动
 */
import useCanvasCopyPasteStore from '@/store/modules/useCanvasCopyPasteStore'
import WorkSpace from './WorkSpace'

export default class Hotkeys {
  constructor() {
    this.workspace = new WorkSpace()
    this.copyPasteStore = useCanvasCopyPasteStore()
    this.fabricCanvas = this.workspace.canvas
    this.history = []
    this.currentIndex = -1

    // this.saveHistory()
    this.handleBindKeydown()
  }

  handleBindKeydown() {
    document.addEventListener('keydown', (event) => {
      const activeObject = this.fabricCanvas.getActiveObject()
      const isMetaOrCtrlKey = event.metaKey || event.ctrlKey

      const moveObject = (direction) => {
        if (activeObject) {
          event.preventDefault()
          switch (direction) {
            case 'up':
              activeObject.top -= 1
              break
            case 'down':
              activeObject.top += 1
              break
            case 'left':
              activeObject.left -= 1
              break
            case 'right':
              activeObject.left += 1
              break
          }
          activeObject.setCoords()
        }
      }

      switch (event.key) {
        case 'ArrowUp':
          moveObject('up')
          break
        case 'ArrowDown':
          moveObject('down')
          break
        case 'ArrowLeft':
          moveObject('left')
          break
        case 'ArrowRight':
          moveObject('right')
          break
        case 's':
          if (isMetaOrCtrlKey) event.preventDefault()
          break
        case 'c':
        case 'C':
          if (isMetaOrCtrlKey) {
            this.copyPasteStore.copy(this.fabricCanvas)
          }
          break
        case 'v':
        case 'V':
          if (isMetaOrCtrlKey) {
            this.copyPasteStore.paste(this.fabricCanvas)
          }
          break
      }

      // Only request render if activeObject exists and is moved
      if (
        activeObject &&
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)
      ) {
        this.fabricCanvas.requestRenderAll()
      }
    })
  }
}
