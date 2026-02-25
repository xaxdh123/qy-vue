import GLTFManager from '../Manager'
import type { AssociateMap } from '../Manager'
import * as THREE from 'three'
import { Vars } from '../Vars'
import type { BoxBase } from '../types'
enum DefineVars {
  上盖长 = '上盖长',
  上盖高 = '上盖高',
  上盖宽 = '上盖宽',
  厚度 = '厚度',
  下盖长 = '下盖长',
  下盖宽 = '下盖宽',
  下盖高 = '下盖高'
}

export default class TDGLH extends GLTFManager implements BoxBase {
  private _gap = 0.01

  _defineVars = {
    [DefineVars.上盖长]: 30,
    [DefineVars.上盖高]: 6,
    [DefineVars.上盖宽]: 20,
    [DefineVars.厚度]: 1,
    [DefineVars.下盖长]: (store) => {
      return store.getVarsValue('上盖长') - this._gap
    },
    [DefineVars.下盖宽]: (store) => {
      return store.getVarsValue('上盖宽') - this._gap
    },
    [DefineVars.下盖高]: 8
  }

  _associateMap = {
    上盖顶面: {
      size: {
        x: DefineVars.上盖长,
        y: DefineVars.厚度,
        z: DefineVars.上盖宽
      }
    },
    上盖右侧面: {
      size: { x: DefineVars.厚度, y: DefineVars.上盖高, z: DefineVars.上盖宽 },
      position: {
        x: {
          vars: DefineVars.上盖长
        }
      }
    },
    上盖左侧面: {
      size: { x: DefineVars.厚度, y: DefineVars.上盖高, z: DefineVars.上盖宽 },
      position: {
        x: {
          vars: Vars.negate(DefineVars.上盖长)
        }
      }
    },
    上盖正面: {
      size: {
        x: DefineVars.上盖长,
        y: DefineVars.上盖高,
        z: DefineVars.厚度
      },
      position: {
        z: DefineVars.上盖宽
      }
    },
    上盖背面: {
      size: {
        x: DefineVars.上盖长,
        y: DefineVars.上盖高,
        z: DefineVars.厚度
      },
      position: {
        z: Vars.negate(DefineVars.上盖宽)
      }
    },
    下盖底面: {
      size: {
        x: DefineVars.下盖长,
        y: DefineVars.厚度,
        z: DefineVars.下盖宽
      }
    },
    下盖右侧面: {
      size: { x: DefineVars.厚度, y: DefineVars.下盖高, z: DefineVars.下盖宽 },
      position: {
        x: {
          vars: DefineVars.下盖长
        }
      }
    },
    下盖左侧面: {
      size: { x: DefineVars.厚度, y: DefineVars.下盖高, z: DefineVars.下盖宽 },
      position: {
        x: {
          vars: Vars.negate(DefineVars.下盖长),
          handler() {}
        }
      }
    },
    下盖正面: {
      size: {
        x: DefineVars.下盖长,
        y: DefineVars.下盖高,
        z: DefineVars.厚度
      },
      position: {
        z: DefineVars.下盖宽
      }
    },
    下盖背面: {
      size: {
        x: DefineVars.下盖长,
        y: DefineVars.下盖高,
        z: DefineVars.厚度
      },
      position: {
        z: Vars.negate(DefineVars.下盖宽)
      }
    }
  }

  constructor(context, gltf) {
    super(context, gltf)
    this._varsRegister(this._defineVars)
    this._associationRegister(this._associateMap)
  }

  static async build(context) {
    return super.build(context, 'src/views/geo/tdg.gltf')
  }
}
