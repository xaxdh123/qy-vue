import type { BasePage, RObject } from './data-contracts'
import request from './http-client'

class QuoteAPI {
  /**
   * No description
   *
   * @tags 报价订单
   * @name GetProductOrgRelList
   * @summary 获取报价产品列表
   * @request POST:/quote/getProductOrgRelList
   */
  getProductOrgRelList = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/quote/getProductOrgRelList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价订单
   * @name GetProductDetails
   * @summary 获取产品详情
   * @request POST:/quote/getProductDetails
   */
  getProductDetails = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/quote/getProductDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new QuoteAPI()
