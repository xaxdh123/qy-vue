import * as THREE from 'three'
import World from './World'
import { throttle } from 'lodash-es'
import {
  isDraggingOnMitt,
  modelIsOpeningOnMitt,
  selectedMeshMitt,
  tabChange3DMitt
} from './Emitter'

export default class Raycaster {
  static instance

  constructor() {
    if (Raycaster.instance) return Raycaster.instance
    Raycaster.instance = this

    this.world = new World()
    this.scene = this.world.scene
    this.camera = this.world.camera
    this.canvas = this.world.canvas
    this.buttonMenu = this.world.buttonMenu

    this.raycaster = new THREE.Raycaster()
    this.raycaster.near = 0.01
    this.raycaster.far = 10000
    this.raycaster.params.Points.threshold = 0.1
    this.raycaster.params.Line.threshold = 0.1

    this.point = new THREE.Vector2()
    this.selectedObject = null
    this.isDragging = false

    this.pointerMoveHandler = throttle(this.onPointerMove.bind(this), 16)
    this.listenersInitialized = false

    this.modelIsOpening = false

    this.rayCasterHelperFlag = false
  }

  initListeners() {
    if (this.listenersInitialized) return
    this.listenersInitialized = true

    isDraggingOnMitt((val) => (this.isDragging = val))

    window.addEventListener('pointermove', this.pointerMoveHandler)
    window.addEventListener('touchmove', this.pointerMoveHandler)
    window.addEventListener('pointerup', (e) => this.onPointerUp(e))

    modelIsOpeningOnMitt((val) => {
      console.log(val)
      this.modelIsOpening = val
    })
  }

  onPointerMove(e) {
    // 如果选中的对象没有变化，则不进行任何操作
    if (this.selectedObject && this.isSameObjectUnderPointer(e)) {
      return
    }

    // if (this.modelIsOpening) return

    this.resetSelectedObject()

    if (this.rayCasterHelperFlag) {
      this.addRayCasterHelper()
    }

    const rect = this.canvas.getBoundingClientRect()
    this.point.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    this.point.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

    this.raycaster.setFromCamera(this.point, this.camera)

    const intersects = this.raycaster.intersectObjects(
      this.world.model.rayCasterObjs,
      false
    )

    if (intersects.length > 0) {
      this.world.model.rayCasterObjs.forEach((obj) => {
        let intersectedObject = intersects[0]?.object // 获取射线拾取到的第一个对象

        // 循环匹配 name，如果没有匹配到则向 parent 查找
        while (intersectedObject) {
          if (intersectedObject.name === obj.name) {
            this.selectedObject = obj
            selectedMeshMitt(this.selectedObject)

            this.handleIntersect()
            break
          }
          intersectedObject = intersectedObject.parent // 向 parent 继续查找
        }
      })
    } else {
      selectedMeshMitt(null)
    }
  }

  addRayCasterHelper() {
    if (this.rayHelper) this.scene.remove(this.rayHelper)
    this.rayHelper = new THREE.ArrowHelper(
      this.raycaster.ray.direction,
      this.raycaster.ray.origin,
      100,
      0xff0000,
      1,
      0.5
    )
    this.scene.add(this.rayHelper)
  }

  // 辅助函数：判断指针下的对象是否与当前选中的对象相同
  isSameObjectUnderPointer(e) {
    if (!this.selectedObject) return false

    const rect = this.canvas.getBoundingClientRect()
    this.point.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    this.point.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

    this.raycaster.setFromCamera(this.point, this.camera)
    const intersects = this.raycaster.intersectObjects(
      this.world.model.rayCasterObjs,
      false
    )

    return intersects.length > 0 && intersects[0].object === this.selectedObject
  }

  handleIntersect() {
    if (!this.selectedObject.name.includes('item')) {
      return
    }

    if (!this.selectedObject.userData.originalMaterial) {
      this.selectedObject.userData.originalMaterial = {
        color: this.selectedObject.material.color.clone(),
        opacity: this.selectedObject.material.opacity,
        transparent: this.selectedObject.material.transparent
      }
    }

    this.setMaterialHighlight()
  }

  setMaterialHighlight() {
    this.selectedObject.material.color.set('#d1feff')
    this.selectedObject.material.opacity = 0.2
    this.selectedObject.material.transparent = false
  }

  resetSelectedObject() {
    if (this.selectedObject) {
      const originalMaterial = this.selectedObject.userData.originalMaterial
      if (originalMaterial) {
        this.selectedObject.material.color.copy(originalMaterial.color)
        this.selectedObject.material.opacity = originalMaterial.opacity
        this.selectedObject.material.transparent = originalMaterial.transparent
      }
      this.selectedObject = null
    }
  }

  onPointerUp(e) {
    // 如果没有选择对象，或选中的对象不包含 'item'，直接返回
    if (!this.selectedObject || !this.selectedObject.name.includes('item')) {
      {
        this.buttonMenu.hide()
        return
      }
    }

    // 如果当前是 2D 模式，或者正在拖拽，或者菜单已激活，隐藏菜单并返回
    if (
      (this.world.tabName && this.world.tabName.includes('2D')) ||
      this.isDragging ||
      this.buttonMenu.isActive
    ) {
      this.buttonMenu.hide()
      return
    }

    // 如果通过条件检查，进行tab切换和设置菜单位置
    tabChange3DMitt(this.selectedObject.parent)
    selectedMeshMitt(this.selectedObject)

    // 设置按钮菜单位置并显示
    this.buttonMenu.setPosition(e.clientX, e.clientY)
    this.buttonMenu.show()
  }

  dispose() {
    window.removeEventListener('pointermove', this.pointerMoveHandler)
    window.removeEventListener('touchmove', this.pointerMoveHandler)
    window.removeEventListener('pointerup', this.onPointerUp)
  }
}
