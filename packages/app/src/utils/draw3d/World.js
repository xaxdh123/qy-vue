import Animations from './Animations'
import Camera from './Camera'
import Controls from './Controls'
import Environment from './Environment'
import Helper from './Helper'
import Light from './Light'
import Loader from './Loader'
import Material from './Material'
import MathUtils from './Math'
import Objects from './Objects'
import Renderer from './Renderer'
import Scene from './Scene'
import Texture from './Texture'
import Utils from './Utils'
import Size from './Size'
import DragUtils from './DragUtils'
import * as THREE from 'three'
import Raycaster from './Raycaster'
import { getCanvas3DInstanceMitt, modelLoadMitt } from './Emitter'
import {
  startLoadingTask,
  stopLoadingTask,
  tabChangeOnMitt
} from '../draw2d/Emitter'
import ButtonMenu from './ButtonMenu'
import Composer from './Composer'
import Position from './Position'
import { LoadingManager } from 'three'
import { ElMessage } from 'element-plus'
import Menus from './Menus'

export default class World {
  static instance
  constructor(canvas, forceNew = false) {
    if (World.instance && !forceNew) {
      return World.instance
    }

    World.instance = this

    this.canvas = canvas
    this.size = new Size()
    this.buttonMenu = new ButtonMenu()

    this.scene = new Scene().scene
    this.cameraInstance = new Camera()
    this.camera = this.cameraInstance.camera
    this.renderer = new Renderer(canvas).renderer
    this.controls = new Controls().controls

    this.environment = new Environment()
    this.lights = new Light().lights
    this.helper = new Helper()
    this.objects = new Objects()
    this.rayCaster = new Raycaster()

    this.animation = new Animations()
    this.material = new Material()
    this.texture = new Texture()
    this.tab = null

    this.composer = new Composer()
    this.loader = new Loader()
    this.utils = new Utils()
    this.dragUtils = new DragUtils()
    this.posUtils = new Position()

    this.Manager = new LoadingManager()

    this.model = {
      animations: [],
      rayCasterObjs: [],
      instance: null
    }

    this.init()
  }

  init() {
    this.size.addEventListener()
    this.menus = new Menus()
    tabChangeOnMitt((val) => {
      this.tabName = val
    })
  }

  /**
   *  加载模型
   * @param {String} path - 模型路径
   * @param {Array} rcObjs - 射线检测对象，除了默认的会添加name包含item的项，这里在补充需要作为射线检测的对象name
   * @param {Array} morePaths - 多个模型的路径，[{path: '', rcObjs: []},...]
   */
  async loadModel(path = [], rcObjs = []) {
    try {
      startLoadingTask()

      this._unLoadAndProcessModel()

      if (path.length > 0) {
        // 使用 for...of 循环来等待每个异步操作
        for (const [index, p] of path.entries()) {
          const obj = await this.loader.loadGLTFModel(p)
          // console.log(obj)
          if (index === 0) {
            this.model.instance = obj.scene
          } else {
            this.model.instance.add(obj.scene)
          }
          // 确保动画和骨骼正确关联
          if (obj.animations.length > 0) {
            this.model.animations = this.model.animations.concat(obj.animations)
            this._validateAnimationTracks(obj.animations, obj.scene)
          }
        }
      }

      setTimeout(() => {
        console.log(this.model, this.scene)
        console.log(this.rayCaster)
      }, 5000)
      // return

      this._extractGroupsFromModel(rcObjs)

      this._setupModelInteractions(rcObjs)

      stopLoadingTask()
    } catch (error) {
      ElMessage.error('模型加载失败')
      console.error('Error loading model:', error)
      stopLoadingTask()
    }
  }

  // 清空场景
  _unLoadAndProcessModel() {
    this.scene.remove(...this.scene.children)

    if (this.model) {
      // 定义可能的名称列表
      const objectNames = [
        'model',
        'body',
        'top',
        'bottom',
        'left',
        'right',
        'Scene'
      ]

      this.scene.remove(...this.scene.children)
      this.animation.dispose()

      // 遍历这些名称，找到并删除对应的对象
      objectNames.forEach((name) => {
        const objectToRemove = this.scene.getObjectByName(name)
        if (objectToRemove) {
          this.scene.remove(objectToRemove)
        }
      })

      this.model = {
        animations: [],
        rayCasterObjs: [],
        instance: null
      }
    }
  }

  // 验证动画轨道
  _validateAnimationTracks(animations, scene) {
    animations.forEach((animation) => {
      animation.tracks.forEach((track) => {
        const nodeName = track.name.split('.')[0]
        const node = scene.getObjectByName(nodeName)
        if (!node) {
          console.warn(`找不到动画轨道对应的节点: ${nodeName}`)
          // 这里可以添加处理逻辑，比如重命名轨道或跳过该动画
        }
      })
    })
  }

  // 模型数据预处理
  _extractGroupsFromModel(rcObjs = []) {
    if (this.model.instance.length <= 0) {
      ElMessage.error('模型加载失败！', model)
      return
    }

    // 创建一个用于射线检测的对象数组
    const traverseAndCollect = (obj, parent) => {
      if (obj.name.includes('item')) {
        if (obj.isMesh) {
          obj.frustumCulled = false // 解决透视问题
          obj.material = obj.material.clone()
          this.model.rayCasterObjs.push(obj)
        }
      }

      if (obj.children && obj.children.length > 0) {
        obj.children.forEach((child) => traverseAndCollect(child, obj))
      }

      if (parent === undefined) {
        obj.updateMatrixWorld(true)
      }
    }

    traverseAndCollect(this.model.instance)

    this.scene.add(this.model.instance)

    if (rcObjs.length > 0) {
      rcObjs.forEach((obj) => {
        let rayCasterInstance = this.scene.getObjectByName(obj)
        this.model.rayCasterObjs.push(rayCasterInstance)
      })
    }

    modelLoadMitt({ model: this.model })
  }

  // 设置模型交互
  _setupModelInteractions(rcObjs = []) {
    // this.dragUtils.init(this.model.instance)

    if (this.model.rayCasterObjs?.length > 0) {
      this.rayCaster.initListeners()
    }
    if (this.model.animations?.length > 0) {
      this.animation.loadModelAnimation(this.model)
      this.animation.startAnimation()
    }

    // this.helper.init()
    getCanvas3DInstanceMitt({
      world: World.instance,
      posUtils: this.posUtils,
      materialUtils: this.material
    })
  }
}
