import type { RObject } from './data-contracts'
import request from './http-client'

class TypesetAPI {
  /**
   * No description
   *
   * @tags typeset
   * @name GetTypesetRecord
   * @request GET:/typeset/machine/getTypesetRecord
   */
  getTypesetRecord = (
    query: {
      no: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/typeset/machine/getTypesetRecord`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags typeset
   * @name Add
   * @request GET:/typeset/machine/add
   */
  add = (
    query: {
      no: string
      machine: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/typeset/machine/add`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new TypesetAPI()
