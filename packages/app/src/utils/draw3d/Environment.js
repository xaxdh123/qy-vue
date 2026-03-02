import * as THREE from 'three'
import World from './World'
import { sceneColorOnMitt } from './Emitter'
import { setCanvasBackground } from '../draw2d/BodyBackground'

export default class Environment {
  constructor() {
    this.world = new World()
    this.scene = this.world.scene
    this.setEnvironment()
  }

  setEnvironment() {
    // 设置场景背景色
    // this.scene.background = new THREE.Color('#E9E4E4') // 背景色
    // this.updateColor()
  }

  updateColor() {
    sceneColorOnMitt((e) => {
      this.scene.background = new THREE.Color(e) // 背景色

      setCanvasBackground(e)
    })
  }
}
