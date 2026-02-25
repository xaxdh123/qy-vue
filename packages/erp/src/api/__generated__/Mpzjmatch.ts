import type { ErpMpzjMatchMain, ErpMpzjMatchQo, ErpMpzjMatchVo, RObject } from './data-contracts'
import request from './http-client'

class MpzjmatchAPI {
  /**
   * No description
   *
   * @tags 名片之家匹配
   * @name UpdateProductMatch
   * @summary 修改Mpzj货品匹配规则
   * @request POST:/mpzjmatch/updateProductMatch
   */
  updateProductMatch = (data: ErpMpzjMatchVo, configs = {}) =>
    request<RObject, any>({
      url: `/mpzjmatch/updateProductMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 名片之家匹配
   * @name SaveMpzjMatch
   * @summary 保存sd货品匹配规则
   * @request POST:/mpzjmatch/saveMpzjMatch
   */
  saveMpzjMatch = (data: ErpMpzjMatchVo, configs = {}) =>
    request<RObject, any>({
      url: `/mpzjmatch/saveMpzjMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 名片之家匹配
   * @name GetMpzjProductDetails
   * @summary 获取Mpzj产品详情
   * @request POST:/mpzjmatch/getMpzjProductDetails
   */
  getMpzjProductDetails = (
    query: {
      productID: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/mpzjmatch/getMpzjProductDetails`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 名片之家匹配
   * @name GetMpzjMatchList
   * @summary 获取Mpzj匹配规则列表
   * @request POST:/mpzjmatch/getMpzjMatchList
   */
  getMpzjMatchList = (data: ErpMpzjMatchQo, configs = {}) =>
    request<RObject, any>({
      url: `/mpzjmatch/getMpzjMatchList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 名片之家匹配
   * @name GetDetails
   * @summary 获取Mpzj匹配详情
   * @request POST:/mpzjmatch/getDetails
   */
  getDetails = (data: ErpMpzjMatchMain, configs = {}) =>
    request<RObject, any>({
      url: `/mpzjmatch/getDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 名片之家匹配
   * @name DelProductMatch
   * @summary 删除Mpzj匹配规则
   * @request POST:/mpzjmatch/delProductMatch
   */
  delProductMatch = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/mpzjmatch/delProductMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 名片之家匹配
   * @name GetMpzjProductQuote
   * @summary 获取Mpzj匹配报价
   * @request GET:/mpzjmatch/getMpzjProductQuote
   */
  getMpzjProductQuote = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/mpzjmatch/getMpzjProductQuote`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 名片之家匹配
   * @name GetMpzjProductList
   * @summary 获取Mpzj产品列表
   * @request GET:/mpzjmatch/getMpzjProductList
   */
  getMpzjProductList = (configs = {}) =>
    request<RObject, any>({
      url: `/mpzjmatch/getMpzjProductList`,
      method: 'GET',
      ...configs
    })
}

export default new MpzjmatchAPI()
