import type { AssociateMap } from './Manager'
import type { VarsStore } from './Vars'

export type VarsGetter = (store: VarsStore) => string | number
export interface BoxBase {
  _defineVars: {
    [K: number]: number
  }
  _associateMap: AssociateMap
}
