import * as THREE from 'three'
import World from './World'
import { DragControls } from 'three/examples/jsm/controls/DragControls'
import { isDraggingOnMitt, tabChange3DMitt } from '../draw3d/Emitter'
export default class DragUtils {
  constructor() {
    this.world = new World()
    this.scene = this.world.scene
    this.camera = this.world.camera
    this.lights = this.world.lights
    this.render = this.world.renderer
    this.controls = this.world.controls
    this.helper = this.world.helper
    this.utils = this.world.utils
    this.draggableGroups = [] // 用于存储可拖拽的组
    this.objects = this.world.objects
    this.objGroups = null
  }

  // 初始化拖拽
  init(objGroups) {
    this.draggableGroups = []
    this.rayCaster = this.world.rayCaster
    this.objGroups = objGroups
    this.objGroups.forEach((group) => {
      this.draggableGroups.push(group)
    })

    isDraggingOnMitt((isDragging) => {
      this.dragUtils.enabled = isDragging
    })

    this.dragUtils = new DragControls(
      this.draggableGroups,
      this.camera,
      this.render.domElement
    )

    this.dragUtils.transformGroup = true
    this.dragUtils.enabled = false

    this.dragUtils.addEventListener('dragstart', (event) => {
      this.controls.enabled = false
    })

    this.dragUtils.addEventListener('dragend', (event) => {
      this.controls.enabled = true
    })

    this.dragUtils.addEventListener('drag', (event) => {
      tabChange3DMitt(event.object)
    })
  }
}
