import type { AjaxResult, JsonNode, PriceAbstractStrategyOrgVO, PricePage } from './data-contracts'
import request from './http-client'

class OrgProductRelAPI {
  /**
   * No description
   *
   * @tags 策略产品关联
   * @name UpAssociatedObject
   * @summary 修改策略组关联产品
   * @request POST:/orgProductRel/upAssociatedObject
   */
  upAssociatedObject = (data: PriceAbstractStrategyOrgVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/orgProductRel/upAssociatedObject`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略产品关联
   * @name GetNonOrgRelProductList
   * @summary 获取未关联策略组的产品列表
   * @request POST:/orgProductRel/getNonOrgRelProductList
   */
  getNonOrgRelProductList = (data: PricePage, configs = {}) =>
    request<JsonNode, AjaxResult>({
      url: `/orgProductRel/getNonOrgRelProductList`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new OrgProductRelAPI()
