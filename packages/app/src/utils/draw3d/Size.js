import * as THREE from 'three'
import World from './World'

export default class Size {
  constructor() {
    this.world = new World()
    this.canvas = this.world.canvas
    this.width = this.canvas.clientWidth
    this.height = this.canvas.clientHeight
    this.pixelRatio = Math.min(window.devicePixelRatio, 2)
    this.frustrum = 5
    this.aspect = this.width / this.height
  }

  addEventListener() {
    this.renderer = this.world.renderer
    const widthCSSValue = this.world.utils.getOriginalCSSValue(
      document.querySelector('.d3Container'),
      'width'
    )
    this.camera = this.world.camera
    window.addEventListener('resize', () => {
      if (widthCSSValue == '100%') {
        this.width = document.body.clientWidth
      } else {
        this.width =
          document.body.clientWidth > 840
            ? document.body.clientWidth - 360
            : document.body.clientWidth
      }
      this.height = document.body.clientHeight
      this.pixelRatio = Math.min(window.devicePixelRatio, 2)
      this.aspect = this.width / this.height

      this.renderer.setSize(this.width, this.height)
      this.renderer.setPixelRatio(this.pixelRatio)
      this.camera.aspect = this.aspect
      this.camera.updateProjectionMatrix()
    })
  }
}
