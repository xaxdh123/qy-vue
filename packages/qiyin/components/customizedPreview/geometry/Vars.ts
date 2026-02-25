import * as THREE from 'three'
import type Geometry from './Geometry'
import type { VarsGetter } from './types'

export enum VarsTokenizer {
  NEGATE = '[[$$_NEGATE]]'
}

export type VarsStoreCache = Map<string, Vars>

export class VarsStore {
  private static _instance: VarsStore = null

  store: VarsStoreCache = new Map()

  constructor() {
    ;(window as any).get_store = () => {
      console.log(this.store)
    }
  }

  getVars(varName) {
    if (this.store.get(varName)) return this.store.get(varName)

    return null
  }

  getVarsValue(varName) {
    return this.getVars(varName)?.value ?? null
  }

  setVarsValue(varName, value) {
    let vars = this.store.get(varName)
    if (!vars) {
      vars = new Vars(varName, value, this)
      this.store.set(varName, vars)
    }

    vars.value = value
  }

  getVarsTriggerCount() {
    const countMap = {}
    this.store.forEach((value, key) => {
      countMap[key] = value.getterTriggerCount
    })

    return countMap
  }

  static getVarsStore() {
    if (this._instance === null) {
      this._instance = new VarsStore()
    }
    return this._instance
  }
}

type Trigger = {
  vars: Vars
  onTrigger: (...args: any[]) => void
}

export class Vars {
  private _geos: Geometry[] = []
  private _valueGetter: VarsGetter
  private _value: unknown
  private _store: VarsStore
  private _getterTriggerCount = 0
  /**
   * 值计算依赖的Vars实例数组
   */
  private _deps: Vars[] = []
  /**
   * 当前值更新后需要触发的依赖数组
   */
  private _triggers: Trigger[] = []

  private _hasValueGetter: boolean = false

  name: string

  constructor(name, valueOrGetter, store: VarsStore) {
    this.name = name
    this._store = store

    if (typeof valueOrGetter === 'function') {
      this._hasValueGetter = true
      this._valueGetter = valueOrGetter
      this._setComputedValue()
    } else {
      this._value = valueOrGetter
    }

    this._track()
  }

  associate(target) {
    this._geos.push(target)
  }

  get getterTriggerCount() {
    return this._getterTriggerCount
  }

  get value() {
    this._getterTriggerCount++
    return this._value
  }

  set value(val) {
    this._value = +val

    this._applyValueChange()

    this._triggers.forEach(({ onTrigger }) => {
      onTrigger()
    })
  }

  parsedValue(tokenizer: VarsTokenizer) {
    if (!tokenizer) return this._value

    if (tokenizer === VarsTokenizer.NEGATE) return -this._value
  }

  trigger(vars: Vars, onTrigger) {
    this._triggers.push({
      vars,
      onTrigger
    })
  }

  private _applyValueChange() {
    this._geos.forEach((geo) => {
      geo.applyVars(this)
    })
  }

  private _setComputedValue() {
    this._value = this._valueGetter(this._store)
  }

  private _track() {
    const before = this._store.getVarsTriggerCount()
    if (this._hasValueGetter) this._setComputedValue()
    const after = this._store.getVarsTriggerCount()

    Object.entries(before).forEach(([n, c]) => {
      if (c !== after[n]) {
        const dep = this._store.getVars(n)
        this._deps.push(dep)
        dep.trigger(this, () => {
          this._setComputedValue()
          this._applyValueChange()
        })
      }
    })
  }

  /**
   * 变量值取反
   * @param varName
   * @returns
   */
  static negate(varName) {
    return `${VarsTokenizer.NEGATE}${varName}`
  }

  static parseToken(varsName: string) {
    const reg = /(\[\[(?:.*)\]\])(.*)/
    const match = varsName.match(reg)
    if (match) {
      return [match[1], match[2]]
    }
    return [null, varsName]
  }
}
