import * as THREE from 'three'
import World from './World'
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

export default class Light {
  constructor() {
    this.world = new World()
    this.scene = this.world.scene
    this.render = this.world.renderer
    this.lights = []
    // this.addDirectionalLight()
    // this.addAmbientLight()
    // this.addPointLight()
    this.addHDRLight3()
  }

  addDirectionalLight() {
    // 创建并设置第一个光源
    this.light1 = new THREE.DirectionalLight(0xffffff, 0.3)
    this.light1.position.set(0.5, 0, 0.866)

    this.scene.add(this.light1)

    this.lights.push(this.light1)
  }

  addAmbientLight() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    this.scene.add(ambientLight)
    this.lights.push(ambientLight)
  }

  addPointLight() {
    this.light = new THREE.PointLight(0xffffff, 5)
    this.scene.add(this.light)
  }

  addHemisphereLight() {
    // 设置场景的环境光
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x000000, 1) // 白色强光和黑色背景
    this.scene.add(hemiLight)
    this.lights.push(hemiLight)
  }

  addHDRLight() {
    const _this = this

    new RGBELoader().load('./envLight.hdr', function (texture) {
      texture.mapping = THREE.EquirectangularReflectionMapping
      // _this.scene.background = texture
      _this.scene.environment = texture

      // 如果你想添加更多效果，调整环境光的强度
      const pmremGenerator = new THREE.PMREMGenerator(_this.render)
      const envMap = pmremGenerator.fromEquirectangular(texture)

      // 将生成的环境贴图应用到场景
      _this.scene.environment = envMap.texture

      // 如果需要进一步优化场景的色调映射
      _this.render.toneMapping = THREE.NeutralToneMapping
      _this.render.toneMappingExposure = 1.5

      // 设置渲染器的背景
      _this.render.outputEncoding = THREE.sRGBEncoding // 使用 sRGB 色彩空间来显示背景

      // 释放纹理和 PMREM 生成器内存
      texture.dispose()
      pmremGenerator.dispose()
    })
  }

  addHDRLight3() {
    const _this = this

    new EXRLoader().load('./hdr/chinese_garden_2k.exr', function (texture) {
      texture.mapping = THREE.EquirectangularReflectionMapping
      _this.lights.push({
        hdr: texture
      })
      _this.scene.environment = texture
      _this.scene.environmentRotation.x = 0
      _this.scene.environmentRotation.y = 5.7
      _this.scene.environmentRotation.z = 0
      _this.scene.environmentIntensity = 0.8
    })
  }

  addHDRLight2() {
    this.pmremGenerator = new THREE.PMREMGenerator(this.render)
    this.pmremGenerator.compileEquirectangularShader()

    this.neutralEnvironment = this.pmremGenerator.fromScene(
      new RoomEnvironment()
    ).texture

    this.scene.environment = this.neutralEnvironment

    // 如果需要进一步优化场景的色调映射
    this.render.toneMapping = THREE.NeutralToneMapping
    this.render.toneMappingExposure = 1
  }
}
