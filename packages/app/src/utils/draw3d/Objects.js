import * as THREE from 'three'
import World from './World'
import { CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'

export default class Objects {
  constructor() {
    this.world = new World()
    this.scene = this.world.scene
  }

  createPlane() {
    this.meshList = this.world.meshList

    if (!this.meshList) return

    if (this.scene.getObjectByName('shadowPlane')) {
      this.scene.remove(this.scene.getObjectByName('shadowPlane'))
    }

    let y = 0
    this.meshList.forEach((i) => {
      i.traverse((child) => {
        const box = new THREE.Box3().setFromObject(child)
        y = box.min.y
      })
    })

    let plane = new THREE.Mesh(
      new THREE.PlaneGeometry(100, 100),
      new THREE.ShadowMaterial({
        color: 0x000000,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.08
      })
    )

    plane.name = 'shadowPlane'
    plane.position.y = y - 0.05
    plane.rotation.x = -Math.PI / 2
    plane.scale.setScalar(10)
    plane.receiveShadow = true

    this.scene.add(plane)
  }

  createRotateBtn(obj) {
    const rotateBtn = document.createElement('span')
    rotateBtn.className = 'icon-[mdi--rotate-360]'
    rotateBtn.style.backgroundColor = 'transparent'

    const rotateObj = new CSS2DObject(rotateBtn)
    rotateObj.position.set(20, 10, 5)
    rotateObj.center.set(0, 1)
    rotateObj.layers.set(0)
    obj.add(rotateObj)
  }
}
