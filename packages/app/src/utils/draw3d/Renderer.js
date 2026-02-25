import * as THREE from 'three'
import World from './World'

export default class renderer {
  constructor(canvas) {
    this.canvas = canvas
    this.world = new World()
    this.size = this.world.size
    this.scene = this.world.scene
    this.camera = this.world.camera
    this.setRenderer()
    this.addEventListeners()
  }

  setRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      canvas: this.canvas,
      alpha: true
    })
    this.renderer.setPixelRatio(window.devicePixelRatio)
    this.renderer.outputEncoding = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.CustomToneMapping
    this.renderer.toneMappingExposure = 2.5
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.setSize(this.size.width, this.size.height)
  }

  addEventListeners() {
    const preventDefault = (event) => {
      event.preventDefault()
      event.stopPropagation()
    }

    ;[
      'mousedown',
      'click',
      'dblclick',
      'contextmenu',
      'wheel',
      'touchstart',
      'touchmove'
    ].forEach((eventName) => {
      this.canvas.addEventListener(eventName, preventDefault, {
        passive: false
      })
    })

    this.canvas.style.pointerEvents = 'auto'
    this.canvas.style.opacity = 1
  }
}
