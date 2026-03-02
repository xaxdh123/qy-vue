import type { BasePage, JsonNode, LogisticsCalc } from './data-contracts'
import request from './http-client'

class RequestAPI {
  /**
   * No description
   *
   * @tags request-controller
   * @name Upload
   * @summary 上传图片
   * @request POST:/request/upload
   */
  upload = (
    query: {
      multipartFiles: File[]
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/upload`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name UpdateStockNum
   * @request POST:/request/updateStockNum
   */
  updateStockNum = (data: any[], configs = {}) =>
    request<JsonNode, any>({
      url: `/request/updateStockNum`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name Logout
   * @request POST:/request/logout
   */
  logout = (configs = {}) =>
    request<string, any>({
      url: `/request/logout`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name LogisticsCalc
   * @summary 物流报价
   * @request POST:/request/logisticsCalc
   */
  logisticsCalc = (data: LogisticsCalc, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/logisticsCalc`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name LogisticsCalcBach
   * @summary 物流报价
   * @request POST:/request/logisticsCalcBach
   */
  logisticsCalcBach = (data: LogisticsCalc[], configs = {}) =>
    request<JsonNode, any>({
      url: `/request/logisticsCalcBach`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetUserList
   * @summary 获取权限系统用户列表(可查询字段：userName)
   * @request POST:/request/getUserList
   */
  getUserList = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getUserList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetSellingWareDetails
   * @summary 获取商品详情
   * @request POST:/request/getSellingWareDetails
   */
  getSellingWareDetails = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getSellingWareDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetPriceRoleStrategy
   * @request GET:/request/priceRole
   */
  getPriceRoleStrategy = (configs = {}) =>
    request<Record<string, string>, any>({
      url: `/request/priceRole`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetRouters
   * @request GET:/request/getRouters
   */
  getRouters = (configs = {}) =>
    request<string, any>({
      url: `/request/getRouters`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetProduceData
   * @request GET:/request/getProduceData
   */
  getProduceData = (configs = {}) =>
    request<string, any>({
      url: `/request/getProduceData`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetInfo
   * @request GET:/request/getInfo
   */
  getInfo = (configs = {}) =>
    request<string, any>({
      url: `/request/getInfo`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetExpressAllList
   * @summary 获取快递公司列表
   * @request GET:/request/getExpressAllList
   */
  getExpressAllList = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getExpressAllList`,
      method: 'GET',
      ...configs
    })
}

export default new RequestAPI()
