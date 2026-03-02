import { OrbitControls } from './OrbitControls'
// import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'
import World from './World'

export default class Controls {
  constructor() {
    this.world = new World()
    this.camera = this.world.camera
    this.renderer = this.world.renderer
    this.scene = this.world.scene
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enableDamping = true
    // this.controls.dampingFactor = 0.1
    this.controls.enablePan = false
    this.controls.rotateSpeed = 0.55
  }
}
