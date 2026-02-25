import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader'
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader'
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module'
import World from './World'

export default class Loader {
  constructor() {
    this.world = new World()
    this.scene = this.world.scene
    this.Manager = this.world.Manager
    this.render = this.world.renderer
    this.loader = new GLTFLoader(this.Manager)

    const THREE_PATH = `https://cdn.jsdelivr.net/npm/three@0.152.0`
    // this.DRACO_LOADER = new DRACOLoader(this.Manager).setDecoderPath(
    //   `${THREE_PATH}/examples/jsm/libs/draco/gltf/`
    // )
    this.DRACO_LOADER = new DRACOLoader(this.Manager).setDecoderPath('./gltf/')
    this.KTX2_LOADER = new KTX2Loader(this.Manager).setTranscoderPath(
      './basis/'
    )
  }

  loadGLTFModel(path) {
    return new Promise((resolve, reject) => {
      this.loader
        .setCrossOrigin('anonymous')
        .setDRACOLoader(this.DRACO_LOADER)
        .setKTX2Loader(this.KTX2_LOADER.detectSupport(this.render))
        .setMeshoptDecoder(MeshoptDecoder)

      this.loader.load(
        path,
        (obj) => {
          const gltfModel = obj
          resolve(gltfModel)
        },
        null,
        (error) => {
          reject(error)
        }
      )
    })
  }

  loadOBJModel(path) {
    return new Promise((resolve, reject) => {
      const objLoader = new OBJLoader() // 创建 OBJLoader 实例
      objLoader.load(
        path,
        (obj) => {
          resolve(obj) // 返回加载的 OBJ 对象
        },
        null,
        (error) => {
          reject(error) // 处理加载错误
        }
      )
    })
  }
}
