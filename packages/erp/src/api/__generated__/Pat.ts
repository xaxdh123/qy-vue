import type { ErpOrderPat, ErpOrderPatOrderRel, ErpOrderPatQo, ErpOrderPatVo, RObject } from './data-contracts'
import request from './http-client'

class PatAPI {
  /**
   * No description
   *
   * @tags 专利
   * @name UpdatePat
   * @request POST:/pat/updatePat
   */
  updatePat = (data: ErpOrderPatVo, configs = {}) =>
    request<RObject, any>({
      url: `/pat/updatePat`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 专利
   * @name SavePat
   * @request POST:/pat/savePat
   */
  savePat = (data: ErpOrderPatVo, configs = {}) =>
    request<RObject, any>({
      url: `/pat/savePat`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 专利
   * @name SaveBatchPatOrderRel
   * @request POST:/pat/saveBatchPatOrderRel
   */
  saveBatchPatOrderRel = (data: ErpOrderPatOrderRel[], configs = {}) =>
    request<RObject, any>({
      url: `/pat/saveBatchPatOrderRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 专利
   * @name RemovePat
   * @request POST:/pat/removePat
   */
  removePat = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/pat/removePat`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 专利
   * @name GetPatList
   * @request POST:/pat/getPatList
   */
  getPatList = (data: ErpOrderPatQo, configs = {}) =>
    request<RObject, any>({
      url: `/pat/getPatList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 专利
   * @name GetPatDetails
   * @request POST:/pat/getPatDetails
   */
  getPatDetails = (data: ErpOrderPat, configs = {}) =>
    request<RObject, any>({
      url: `/pat/getPatDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new PatAPI()
