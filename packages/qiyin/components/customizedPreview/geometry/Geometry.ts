import * as THREE from 'three'
import type { Vars, VarsTokenizer } from './Vars'
//@ts-ignore
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js'
//@ts-ignore
import { FontLoader } from 'three/addons/loaders/FontLoader.js'
import Handler from './Handler'
import type { Direction } from './Manager'

export interface AssociationsCache {
  vars: Vars
  params: CacheParams
  handler: Handler
}

export interface CacheParams {
  type: 'size' | 'position'
  direction: Direction
  token: VarsTokenizer
}

export default class Geometry {
  private _obj3d: THREE.Mesh
  private _textureObj: THREE.Mesh
  private _context
  private _associations: Map<string, AssociationsCache> = new Map()
  corners: THREE.Vector3[]
  size: THREE.Vector3
  position: THREE.Vector3
  name: string = ''

  constructor(context, name, obj3d, textureObj) {
    this.name = name
    this._context = context
    this._textureObj = textureObj
    this._obj3d = obj3d

    this._initBox()
  }

  get obj3d() {
    return this._obj3d
  }

  get textureObj() {
    return this._textureObj
  }

  get group() {
    return this._obj3d.parent
  }

  get associations() {
    return this._associations
  }

  private _initBox() {
    this.updateWorldMatrix()
    this._obj3d.geometry.computeBoundingBox()
    const vec = new THREE.Vector3()
    this._obj3d.geometry.boundingBox.getSize(vec)

    const low = this._obj3d.geometry.boundingBox.min
    const high = this._obj3d.geometry.boundingBox.max

    this.corners = [
      new THREE.Vector3(low.x, low.y, low.z),
      new THREE.Vector3(high.x, low.y, low.z),
      new THREE.Vector3(low.x, high.y, low.z),
      new THREE.Vector3(low.x, low.y, high.z),
      new THREE.Vector3(high.x, high.y, low.z),
      new THREE.Vector3(high.x, low.y, high.z),
      new THREE.Vector3(low.x, high.y, high.z),
      new THREE.Vector3(high.x, high.y, high.z)
    ]
    this.size = vec
    // this.position = new THREE.Vector3(
    //   (Math.abs(high.x) - Math.abs(low.x)) / 2,
    //   (Math.abs(high.y) - Math.abs(low.y)) / 2,
    //   (Math.abs(high.z) - Math.abs(low.z)) / 2
    // )
    // this.drawBoundingBox()
  }

  /**
   * 绘画出每个角的索引值
   */
  drawCorner() {
    const loader = new FontLoader()
    loader.load('src/three-static/gentilis_bold.typeface.json', (font) => {
      this.corners.forEach((corner, index) => {
        const geometry = new TextGeometry(`${index}`, {
          font: font,
          size: 0.008,
          depth: 0.001
        })
        const mesh = new THREE.Mesh(
          geometry,
          new THREE.MeshBasicMaterial({ color: 0xff0000 })
        )
        mesh.position.set(corner.x, corner.y, corner.z)
        this._context.scene.add(mesh)
      })
    })
  }

  drawBoundingBox() {
    this.updateWorldMatrix()

    const boxHelper = new THREE.BoxHelper(this.group, 0xffff00)

    this._context.scene.add(boxHelper)
  }

  associate(key, vars: Vars, handler, params: CacheParams) {
    this._associations.set(key, {
      vars,
      handler: new Handler(this, handler ?? null),
      params
    })
    vars.associate(this)
  }

  applyVars(vars: Vars) {
    this._associations.forEach((store, key) => {
      if (store.vars === vars) {
        store.handler.effect(store)
        Promise.resolve().then(() => this.updateWorldMatrix())
        //this._updateWorldMatrix()
      }
    })
  }

  updateWorldMatrix() {
    this.group.updateMatrixWorld()
    this._obj3d.updateMatrixWorld()
    this._textureObj.updateMatrixWorld()
    this._obj3d.geometry.boundingBox.applyMatrix4(this._obj3d.matrixWorld)
    this._textureObj.geometry.boundingBox.applyMatrix4(
      this._textureObj.matrixWorld
    )
  }
}
