import type {
  BasePage,
  ErpSd2000MatchMain,
  ErpSdMatchMainQo,
  ErpSdMatchMainVo,
  FinishedProduct,
  JsonNode,
  RObject
} from './data-contracts'
import request from './http-client'

class SdmatchAPI {
  /**
   * No description
   *
   * @tags 盛大匹配
   * @name UpdateProductMatch
   * @summary 修改sd货品匹配规则
   * @request POST:/sdmatch/updateProductMatch
   */
  updateProductMatch = (data: ErpSdMatchMainVo, configs = {}) =>
    request<RObject, any>({
      url: `/sdmatch/updateProductMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 盛大匹配
   * @name SaveSdMatch
   * @summary 保存sd货品匹配规则
   * @request POST:/sdmatch/saveSdMatch
   */
  saveSdMatch = (data: ErpSdMatchMainVo, configs = {}) =>
    request<RObject, any>({
      url: `/sdmatch/saveSdMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 盛大匹配
   * @name GetSdProduct
   * @summary 获取盛大货品
   * @request POST:/sdmatch/getSdProduct
   */
  getSdProduct = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/sdmatch/getSdProduct`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 盛大匹配
   * @name GetSdProductOwnQuote
   * @summary 获取盛大匹配报价
   * @request POST:/sdmatch/getSdProductOwnQuote
   */
  getSdProductOwnQuote = (data: FinishedProduct, configs = {}) =>
    request<RObject, any>({
      url: `/sdmatch/getSdProductOwnQuote`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 盛大匹配
   * @name GetMatchList
   * @summary 获取盛大匹配规则列表
   * @request POST:/sdmatch/getMatchList
   */
  getMatchList = (data: ErpSdMatchMainQo, configs = {}) =>
    request<RObject, any>({
      url: `/sdmatch/getMatchList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 盛大匹配
   * @name GetDetails
   * @summary 获取盛大匹配详情
   * @request POST:/sdmatch/getDetails
   */
  getDetails = (data: ErpSd2000MatchMain, configs = {}) =>
    request<RObject, any>({
      url: `/sdmatch/getDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 盛大匹配
   * @name DelProductMatch
   * @summary 删除盛大品匹配规则
   * @request POST:/sdmatch/delProductMatch
   */
  delProductMatch = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/sdmatch/delProductMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 盛大匹配
   * @name GetSdProductQuote
   * @summary 获取盛大匹配报价
   * @request GET:/sdmatch/getSdProductQuote
   */
  getSdProductQuote = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/sdmatch/getSdProductQuote`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 盛大匹配
   * @name GetSdMenu
   * @summary 获取盛大匹配规则列表
   * @request GET:/sdmatch/getSdMenu
   */
  getSdMenu = (configs = {}) =>
    request<RObject, any>({
      url: `/sdmatch/getSdMenu`,
      method: 'GET',
      ...configs
    })
}

export default new SdmatchAPI()
