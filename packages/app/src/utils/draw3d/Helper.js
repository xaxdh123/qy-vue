import * as THREE from 'three'
import World from './World'
import { GUI } from 'three/examples/jsm/libs/lil-gui.module.min'
import Stats from 'three/examples/jsm/libs/stats.module.js'

export default class Helper {
  static instance
  constructor() {
    if (Helper.instance) {
      return Helper.instance
    }

    Helper.instance = this

    this.world = new World()
    this.scene = this.world.scene
    this.camera = this.world.camera
    this.lights = this.world.lights
    this.render = this.world.renderer

    this.lightHelp = []
  }

  init() {
    this.helper = new GUI()

    this.cameraHelper()
    this.gridHelper()
    this.axesHelper()
    // this.meshStandardMaterialHelper()
    this.renderHelper()
    if (this.lights.length > 0) {
      this.lightHelper()
    }

    this.stats = new Stats()
    document.body.appendChild(this.stats.dom)
  }

  cameraHelper() {
    const cameraFolder = this.helper.addFolder('Camera')
    const cameraHelperInstance = new THREE.CameraHelper(this.camera)
    this.scene.add(cameraHelperInstance)
    cameraFolder
      .add(this.camera.position, 'x', -20, 20, 0.01)
      .name('x')
      .listen()
    cameraFolder
      .add(this.camera.position, 'y', -20, 20, 0.01)
      .name('y')
      .listen()
    cameraFolder
      .add(this.camera.position, 'z', -20, 20, 0.01)
      .name('z')
      .listen()
  }

  lightHelper() {
    // 创建主 Light 文件夹
    const lightFolder = this.helper.addFolder('Light')

    // 遍历每个灯光
    this.lights.forEach((light) => {
      if (light.hdr) {
        const lightSubFolder = lightFolder.addFolder('hdrLight')

        const rx = this.scene.environmentRotation.x
        const ry = this.scene.environmentRotation.y
        const rz = this.scene.environmentRotation.z
        const iy = this.scene.environmentIntensity

        // 初始旋转值对象
        const rotation = {
          rotationX: rx,
          rotationY: ry,
          rotationZ: rz,
          intensity: iy
        }

        // 添加旋转控制
        lightSubFolder
          .add(rotation, 'rotationX', 0, Math.PI * 2, 0.1)
          .name('Rotation X')
          .onChange(() => updateEnvironmentRotation())

        lightSubFolder
          .add(rotation, 'rotationY', 0, Math.PI * 2, 0.1)
          .name('Rotation Y')
          .onChange(() => updateEnvironmentRotation())

        lightSubFolder
          .add(rotation, 'rotationZ', 0, Math.PI * 2, 0.1)
          .name('Rotation Z')
          .onChange(() => updateEnvironmentRotation())

        lightSubFolder
          .add(rotation, 'intensity', 0, 10, 0.1)
          .name('intensity')
          .onChange(() => updateEnvironmentRotation())

        // 更新环境贴图旋转
        const updateEnvironmentRotation = () => {
          if (this.scene.environment) {
            this.scene.environmentRotation.y = rotation.rotationY
            this.scene.environmentRotation.z = rotation.rotationZ
            this.scene.environmentRotation.x = rotation.rotationX

            this.scene.environmentIntensity = rotation.intensity
          }
        }
        return
      }

      // 为每个灯光创建一个子文件夹
      const lightSubFolder = lightFolder.addFolder(
        light.type || 'Unnamed Light'
      )

      // 添加强度控制
      lightSubFolder
        .add(light, 'intensity', 0, 1000, 0.1)
        .name('Intensity')
        .listen()

      // 添加颜色控制
      lightSubFolder.addColor(light, 'color').name('Color').listen()

      // 根据灯光类型添加额外的控制
      switch (light.type) {
        case 'AmbientLight':
          break
        case 'DirectionalLight':
          // 添加 DirectionalLightHelper
          const directionLightHelper = new THREE.DirectionalLightHelper(
            light,
            3
          )
          this.scene.add(directionLightHelper)

          this.lightHelp.push(directionLightHelper)

          // 添加位置控制
          lightSubFolder
            .add(light.position, 'x', -10, 10, 1)
            .name('X Position')
            .listen()
          lightSubFolder
            .add(light.position, 'y', -10, 10, 1)
            .name('Y Position')
            .listen()
          lightSubFolder
            .add(light.position, 'z', -10, 10, 1)
            .name('Z Position')
            .listen()

          break
        case 'PointLight':
          // 添加 PointLightHelper（如果需要）
          const pointLightHelper = new THREE.PointLightHelper(light, 3)
          this.scene.add(pointLightHelper)
          this.lightHelp.push(pointLightHelper)

          // 添加位置控制
          lightSubFolder
            .add(light.position, 'x', -10, 10, 1)
            .name('X Position')
            .listen()
          lightSubFolder
            .add(light.position, 'y', -10, 10, 1)
            .name('Y Position')
            .listen()
          lightSubFolder
            .add(light.position, 'z', -10, 10, 1)
            .name('Z Position')
            .listen()
          break
        case 'SpotLight':
          // 添加 SpotLightHelper（如果需要）
          const spotLightHelper = new THREE.SpotLightHelper(light, 3)
          this.scene.add(spotLightHelper)
          this.lightHelp.push(spotLightHelper)

          // 添加位置控制
          lightSubFolder
            .add(light.position, 'x', -100, 100, 1)
            .name('X Position')
            .listen()
          lightSubFolder
            .add(light.position, 'y', -100, 100, 1)
            .name('Y Position')
            .listen()
          lightSubFolder
            .add(light.position, 'z', -100, 100, 1)
            .name('Z Position')
            .listen()

          // 添加其他 SpotLight 特有的控制
          lightSubFolder
            .add(light, 'penumbra', 0, 1, 0.01)
            .name('Penumbra')
            .listen()
          lightSubFolder
            .add(light, 'angle', 0, Math.PI / 2, 0.01)
            .name('Angle')
            .listen()
          lightSubFolder
            .add(light, 'distance', 0, 1000, 0.1)
            .name('Distance')
            .listen()
          lightSubFolder.add(light, 'decay', 0, 10, 0.1).name('Decay').listen()
          break
        default:
          console.warn(`Unsupported light type: ${light.type}`)
      }
    })
  }
  gridHelper() {
    this.grid = new THREE.GridHelper(30, 30, 0x000000, 0x000000)
    this.grid.material.opacity = 0.2
    this.grid.material.transparent = true
    this.scene.add(this.grid)

    const gridFolder = this.helper.addFolder('Grid')
    gridFolder.add(this.grid, 'visible').name('visible').listen()
  }

  // 坐标轴
  axesHelper() {
    this.axes = new THREE.AxesHelper(10)
    this.scene.add(this.axes)

    const axesFolder = this.helper.addFolder('Axes')
    axesFolder.add(this.axes, 'visible').name('visible').listen()
  }

  meshStandardMaterialHelper() {
    // 创建 'MeshStandardMaterial' 控制面板
    const meshStanderMaterialFolder = this.helper.addFolder(
      'MeshStandardMaterial'
    )

    // 获取名为 'model' 的对象
    const model = this.scene.getObjectByName('model')

    let mesh = null

    console.log(model)

    // 遍历模型中的子对象，找到材质名称为 '外面' 的 Mesh
    model.traverse((child) => {
      console.log(child.name)
      if (child.isMesh && child.material.name === '外面') {
        mesh = child
      }
    })

    console.log(mesh)

    // 如果找到目标 Mesh，则添加控制项到 GUI
    if (mesh) {
      meshStanderMaterialFolder
        .add(mesh.material, 'roughness', 0, 1, 0.01)
        .name('Roughness')
        .listen()

      meshStanderMaterialFolder
        .add(mesh.material, 'metalness', 0, 1, 0.01)
        .name('Metalness')
        .listen()

      meshStanderMaterialFolder
        .add(mesh.material, 'wireframe')
        .name('Wireframe')
        .listen()

      // 添加 'visible' 属性控制项
      meshStanderMaterialFolder.add(mesh, 'visible').name('Visible').listen()

      meshStanderMaterialFolder
        .add(mesh.material, 'depthFunc')
        .name('depthFunc')
        .listen()

      meshStanderMaterialFolder
        .add(mesh.material, 'depthTest')
        .name('depthTest')
        .listen()

      meshStanderMaterialFolder
        .add(mesh.material, 'depthWrite')
        .name('depthWrite')
        .listen()

      meshStanderMaterialFolder
        .add(mesh.material, 'aoMapIntensity', 0, 10, 0.1)
        .name('aoMapIntensity')
        .listen()

      // 如果有自发光（Emissive）属性
      if (mesh.material.emissive) {
        meshStanderMaterialFolder
          .addColor(mesh.material, 'emissive')
          .name('Emissive Color')
          .listen()

        meshStanderMaterialFolder
          .add(mesh.material, 'emissiveIntensity', 0, 10, 0.1)
          .name('Emissive Intensity')
          .listen()
      }
    }
  }

  renderHelper() {
    const renderFolder = this.helper.addFolder('Render')

    renderFolder
      .add(this.render, 'toneMappingExposure', 0, 10, 0.1)
      .name('toneMappingExposure')
      .listen()

    renderFolder
      .add(this.render, 'toneMapping', {
        NoTone: THREE.NoToneMapping,
        Linear: THREE.LinearToneMapping,
        Reinhard: THREE.ReinhardToneMapping,
        Cineon: THREE.CineonToneMapping,
        ACESFilmic: THREE.ACESFilmicToneMapping,
        AGX: THREE.AgXToneMapping,
        Neutral: THREE.NeutralToneMapping,
        Custom: THREE.CustomToneMapping
      })
      .name('toneMapping')
      .onChange((value) => {
        this.render.toneMapping = value
      })
  }

  objHelper(obj) {
    console.log(this.helper)
    const objFolder = this.helper.addFolder(obj.name)

    const objPositionFolder = objFolder.addFolder('Position')
    objPositionFolder.add(obj.position, 'x', -5, 5, 0.1).name('x').listen()
    objPositionFolder.add(obj.position, 'y', -5, 5, 0.1).name('y').listen()
    objPositionFolder.add(obj.position, 'z', -5, 5, 0.1).name('z').listen()

    const objRotationFolder = objFolder.addFolder('Rotation')
    objRotationFolder
      .add(obj.rotation, 'x', 0, Math.PI * 2, 0.1)
      .name('x')
      .listen()
    objRotationFolder
      .add(obj.rotation, 'y', 0, Math.PI * 2, 0.1)
      .name('y')
      .listen()
    objRotationFolder
      .add(obj.rotation, 'z', 0, Math.PI * 2, 0.1)
      .name('z')
      .listen()

    objFolder.add(obj, 'visible').name('visible').listen()

    const objScaleFolder = objFolder.addFolder('Scale')
    objScaleFolder.add(obj.scale, 'x', 0, 10, 0.1).name('x').listen()
    objScaleFolder.add(obj.scale, 'y', 0, 10, 0.1).name('y').listen()
    objScaleFolder.add(obj.scale, 'z', 0, 10, 0.1).name('z').listen()
  }

  addBoxHelper(obj) {
    // this.removeBoxHelper()
    // const boxHelper = new THREE.BoxHelper(obj, '#77b86d')
    // boxHelper.name = 'boxHelper'
    // this.scene.add(boxHelper)
  }

  removeBoxHelper() {
    // const boxHelper = this.scene.getObjectByName('boxHelper')
    // if (boxHelper) {
    //   this.scene.remove(boxHelper)
    // }
  }

  updateBoxHelper(obj) {
    // const boxHelper = this.scene.getObjectByName('boxHelper')
    // if (boxHelper) {
    //   boxHelper.setFromObject(obj)
    // } else {
    //   console.warn('BoxHelper not found in scene.')
    // }
  }
}
