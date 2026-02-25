import * as THREE from 'three'
import World from './World'

export default class Menus {
  constructor() {
    this.world = new World()
    this.scene = this.world.scene
    this.lights = this.world.lights
    this.render = this.world.renderer
  }

  openShadow() {
    this.model = this.world.model
    this.lights.forEach((light) => {
      if (light.type === 'DirectionalLight') {
        light.castShadow = true
        light.shadow.mapSize.set(2048, 2048)
        light.shadow.camera.near = 0.01
        light.shadow.camera.far = 1000
        light.position.set(4, 2, 4)
        light.intensity = 4.2
      }
    })

    this.model.instance.traverse((child) => {
      if (child.name == 'back' || child.name == 'bottom') {
        child.receiveShadow = true
        return
      }

      if (child.isMesh) {
        child.castShadow = true
        child.receiveShadow = true
      }
    })
  }
}
