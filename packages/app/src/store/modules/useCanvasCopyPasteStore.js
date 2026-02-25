const useCanvasCopyPasteStore = defineStore('copyPaste', {
  state: () => ({
    clipboard: null
  }),
  actions: {
    copy(fabricCanvas) {
      if (!fabricCanvas) return

      let activeObject = fabricCanvas.getActiveObject()

      if (!activeObject || activeObject.isEditing) return

      if (activeObject.type === 'activeSelection') {
        // 如果选中了多个对象
        activeObject.clone((cloned) => {
          this.clipboard = cloned
        })
      } else {
        // 仅选中一个对象
        activeObject.clone((cloned) => {
          this.clipboard = cloned
        })
      }
    },
    paste(fabricCanvas) {
      if (!fabricCanvas || !this.clipboard) return

      let activeObject = fabricCanvas.getActiveObject()

      if (activeObject && activeObject.isEditing) return

      console.log('this.clipboard', this.clipboard)
      this.clipboard.clone((cloned) => {
        fabricCanvas.discardActiveObject()

        // 克隆对象的位置偏移量
        cloned.set({
          left: cloned.left + 10,
          top: cloned.top + 10,
          originName: '粘贴',
          evented: true
        })

        if (cloned.type === 'activeSelection') {
          // 如果粘贴的是多个对象
          cloned.canvas = fabricCanvas
          cloned.forEachObject((obj) => {
            obj.originName = '粘贴'
            fabricCanvas.add(obj)
          })

          // This line is important to set the active selection on the canvas
          cloned.setCoords()
        } else {
          // 如果粘贴的是单个对象
          fabricCanvas.add(cloned)
        }

        this.clipboard.top += 10
        this.clipboard.left += 10

        fabricCanvas.setActiveObject(cloned)

        requestAnimationFrame(() => {
          fabricCanvas.requestRenderAll()
        })
      })
    }
  }
})

export default useCanvasCopyPasteStore
