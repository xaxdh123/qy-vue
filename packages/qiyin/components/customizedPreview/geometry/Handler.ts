import type Geometry from './Geometry'
import type { AssociationsCache, CacheParams } from './Geometry'
import type { Vars } from './Vars'
import { VarsStore } from './Vars'
import * as THREE from 'three'

export default class Handler {
  private _geo: Geometry
  private _fn: Function | null

  constructor(geo, fn) {
    this._geo = geo
    this._fn = fn
  }

  effect(varsCache: AssociationsCache) {
    let fn

    if (varsCache.params.type === 'size') fn = this.setSize
    if (varsCache.params.type === 'position') fn = this.setPosition
    if (this._fn) fn = this._fn

    fn.call(
      this,
      this._geo,
      varsCache.params,
      varsCache.vars.parsedValue(varsCache.params.token)
    )
  }

  setSize(geo: Geometry, params: CacheParams, value) {
    const order = 'xyz'
    const scales = geo.obj3d.parent.scale.toArray()
    const index = order.indexOf(params.direction)
    scales[index] = value / geo.size[params.direction]
    geo.obj3d.parent.scale.set(...scales)

    geo.updateWorldMatrix()
  }

  setPosition(geo: Geometry, params: CacheParams, value) {
    const { parent } = geo.obj3d
    const order = 'xyz'
    const index = order.indexOf(params.direction)
    const v1 = new THREE.Vector3()
    // 当前的世界坐标
    const v1array = geo.obj3d.parent.getWorldPosition(v1).toArray()
    // 变更后的世界坐标
    v1array[index] = value / 2 - (value > 0 ? geo.size.x / 2 : -geo.size.x / 2)
    parent.position.copy(new THREE.Vector3(...v1array))

    geo.updateWorldMatrix()
  }
}
