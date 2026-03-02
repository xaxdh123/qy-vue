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
  upload = (query: { multipartFiles: File[] }) =>
    request<JsonNode, any>({
      url: `/request/upload`,
      method: 'POST',
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name UpdateStockNum
   * @request POST:/request/updateStockNum
   */
  updateStockNum = (data: any[]) =>
    request<JsonNode, any>({
      url: `/request/updateStockNum`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name Logout
   * @request POST:/request/logout
   */
  logout = () =>
    request<string, any>({
      url: `/request/logout`,
      method: 'POST'
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name LogisticsCalc
   * @summary 物流报价
   * @request POST:/request/logisticsCalc
   */
  logisticsCalc = (data: LogisticsCalc) =>
    request<JsonNode, any>({
      url: `/request/logisticsCalc`,
      method: 'POST',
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
  logisticsCalcBach = (data: LogisticsCalc[]) =>
    request<JsonNode, any>({
      url: `/request/logisticsCalcBach`,
      method: 'POST',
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
  getSellingWareDetails = (data: BasePage) =>
    request<JsonNode, any>({
      url: `/request/getSellingWareDetails`,
      method: 'POST',
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetRouters
   * @request GET:/request/getRouters
   */
  getRouters = () =>
    request<string, any>({
      url: `/request/getRouters`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetProduceData
   * @request GET:/request/getProduceData
   */
  getProduceData = () =>
    request<string, any>({
      url: `/request/getProduceData`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetInfo
   * @request GET:/request/getInfo
   */
  getInfo = () =>
    request<string, any>({
      url: `/request/getInfo`,
      method: 'GET'
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetExpressAllList
   * @summary 获取快递公司列表
   * @request GET:/request/getExpressAllList
   */
  getExpressAllList = () =>
    request<JsonNode, any>({
      url: `/request/getExpressAllList`,
      method: 'GET'
    })

}

export default new RequestAPI()
