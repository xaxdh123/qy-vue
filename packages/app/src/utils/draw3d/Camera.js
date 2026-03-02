import * as THREE from 'three'
import World from './World'
// import { environments } from './Environments'

export default class Camera {
  constructor() {
    this.world = new World()
    this.size = this.world.size
    this.scene = this.world.scene
    this.renderer = this.world.renderer
    this.setCamera()
  }

  setCamera() {
    this.camera = new THREE.PerspectiveCamera(
      60,
      this.size.width / this.size.height,
      0.01,
      10000
    )
    this.camera.position.set(0, 1.5, 5)
    this.scene.add(this.camera)
    this.camera.updateProjectionMatrix()

    this.camera.near = 0.1
    this.camera.far = 1000
    this.camera.updateProjectionMatrix()

    // // 把相机的实体展示出来
    // this.cameraHelper = new THREE.CameraHelper(this.camera)
    // this.scene.add(this.cameraHelper)
  }

  resize() {
    this.camera.aspect = this.size.width / this.size.height
    this.camera.updateProjectionMatrix()
  }
}
