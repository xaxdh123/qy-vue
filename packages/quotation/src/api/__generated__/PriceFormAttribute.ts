import type { AjaxResult, JsonNode } from './data-contracts'
import request from './http-client'

class PriceFormAttributeAPI {
  /**
   * No description
   *
   * @tags 表单属性模块
   * @name SaveAttribute
   * @summary 新增属性
   * @request POST:/priceFormAttribute/saveAttribute
   */
  saveAttribute = (
    query: {
      priceFormAttributeVO: JsonNode
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceFormAttribute/saveAttribute`,
      method: 'POST',
      ...configs,
      params: query
    })
}

export default new PriceFormAttributeAPI()
