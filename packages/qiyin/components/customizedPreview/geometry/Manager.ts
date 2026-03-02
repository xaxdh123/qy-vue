import type * as THREE from 'three'
import Geometry, { type CacheParams } from './Geometry'
//@ts-ignore
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Vars, VarsStore, VarsTokenizer } from './Vars'

export type Direction = 'x' | 'y' | 'z'

export type AssociateMap<T extends string = string> = Record<
  T,
  {
    [k: string]: {
      [size in Direction]?:
        | string
        | {
            vars: T
            handler?: (
              geo: Geometry,
              params: CacheParams,
              vars: unknown
            ) => void
          }
    }
  }
>

interface ManagerContext {
  scene: THREE.Scene
  camera: THREE.Camera
  renderer: THREE.WebGL3DRenderTarget
}

export default class GLTFManager {
  private _gltf
  private _geos: Map<string, Geometry> = new Map()
  private _context: ManagerContext

  public varsStore = VarsStore.getVarsStore()

  constructor(context, gltf) {
    console.log(gltf)

    this._gltf = gltf
    this._context = context

    gltf.scene.children.forEach((obj3d) => {
      const geo = new Geometry(
        this._context,
        obj3d.name,
        obj3d.children.find((child) => child.name.includes('_1')),
        obj3d.children.find((child) => child.name.includes('贴图'))
      )
      this._geos.set(obj3d.name, geo)
    })
  }

  get gltf() {
    if (!this._gltf) {
      throw new Error('GLTF模型未初始化')
    }
    return this._gltf
  }

  protected _varsRegister(defineVars: Record<string, any>) {
    Object.entries(defineVars).forEach(([key, value]) => {
      this.varsStore.setVarsValue(key, value)
    })
  }

  protected _associationRegister(map: AssociateMap) {
    this._geos.forEach((geo, key) => {
      const mappings = map[geo.name]
      if (!mappings) return

      for (const type in mappings) {
        for (const direction in mappings[type]) {
          let handler, varsName
          const varsDefines = mappings[type][direction]

          if (typeof varsDefines === 'string') varsName = varsDefines
          else {
            varsName = varsDefines.vars
            handler = varsDefines.handler
          }

          const [token, vName] = Vars.parseToken(varsName)
          geo.associate(
            `${type}:${vName}`,
            this.varsStore.getVars(vName),
            handler,
            {
              type: type as any,
              direction: direction as any,
              token: token as VarsTokenizer
            }
          )
        }
      }
    })
  }

  static async build(context, resource) {
    return new Promise((resolve, reject) => {
      new GLTFLoader().load(
        resource,
        (gltf) => {
          resolve(new this(context, gltf))
        },
        () => {},
        (error) => {
          reject(error)
        }
      )
    })
  }
}
