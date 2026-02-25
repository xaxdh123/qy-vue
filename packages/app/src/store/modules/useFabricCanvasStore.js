export const useFabricCanvasStore = defineStore('canvas', {
  state: () => ({
    canvas: null
  }),
  actions: {
    setCanvas(canvas) {
      this.canvas = canvas
    }
  }
})

export default useFabricCanvasStore
