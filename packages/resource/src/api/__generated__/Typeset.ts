import type { JsonNode, RObject } from './data-contracts'
import request from './http-client'

class TypesetAPI {
  /**
   * No description
   *
   * @tags t-typeset-file-controller
   * @name SaveTTypeset
   * @request POST:/typeset/saveTTypeset
   */
  saveTTypeset = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/typeset/saveTTypeset`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags t-typeset-file-controller
   * @name SaveTFile
   * @request POST:/typeset/saveTFile
   */
  saveTFile = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/typeset/saveTFile`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags t-typeset-file-controller
   * @name GetTTypeset
   * @request GET:/typeset/getTTypeset
   */
  getTTypeset = (
    query: {
      typesetNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/typeset/getTTypeset`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags t-typeset-file-controller
   * @name GetTFile
   * @request GET:/typeset/getTFile
   */
  getTFile = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/typeset/getTFile`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags t-typeset-file-controller
   * @name GetTFileByOrder
   * @request GET:/typeset/getTFileByOrder
   */
  getTFileByOrder = (
    query: {
      orderNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/typeset/getTFileByOrder`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new TypesetAPI()
