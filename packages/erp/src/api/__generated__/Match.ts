import type { ErpProductMatchMain, ErpProductMatchQo, ErpProductMatchVo, RObject } from './data-contracts'
import request from './http-client'

class MatchAPI {
  /**
   * No description
   *
   * @tags 匹配模块
   * @name UpdateProductMatch
   * @summary 修改货品匹配规则
   * @request POST:/match/updateProductMatch
   */
  updateProductMatch = (data: ErpProductMatchVo, configs = {}) =>
    request<RObject, any>({
      url: `/match/updateProductMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 匹配模块
   * @name SaveProductMatch
   * @summary 保存货品匹配规则
   * @request POST:/match/saveProductMatch
   */
  saveProductMatch = (data: ErpProductMatchVo, configs = {}) =>
    request<RObject, any>({
      url: `/match/saveProductMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 匹配模块
   * @name GetMatchList
   * @summary 获取货品匹配规则列表
   * @request POST:/match/getMatchList
   */
  getMatchList = (data: ErpProductMatchQo, configs = {}) =>
    request<RObject, any>({
      url: `/match/getMatchList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 匹配模块
   * @name GetMatchCache
   * @summary 获取货品匹配缓存
   * @request POST:/match/getMatchCache
   */
  getMatchCache = (configs = {}) =>
    request<RObject, any>({
      url: `/match/getMatchCache`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 匹配模块
   * @name GetDetails
   * @summary 获取货品匹配详情
   * @request POST:/match/getDetails
   */
  getDetails = (data: ErpProductMatchMain, configs = {}) =>
    request<RObject, any>({
      url: `/match/getDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 匹配模块
   * @name DelProductMatch
   * @summary 删除货品匹配规则
   * @request POST:/match/delProductMatch
   */
  delProductMatch = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/match/delProductMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 匹配模块
   * @name SetSkuAndCraftCache
   * @summary setSkuAndCraftCache
   * @request GET:/match/setSkuAndCraftCache
   */
  setSkuAndCraftCache = (configs = {}) =>
    request<RObject, any>({
      url: `/match/setSkuAndCraftCache`,
      method: 'GET',
      ...configs
    })
}

export default new MatchAPI()
