import type { AjaxResult, PriceRangeFormVO } from './data-contracts'
import request from './http-client'

class RangeFormAPI {
  /**
   * No description
   *
   * @tags 自定义表单接口
   * @name GenerateName
   * @summary 生成条件的名称
   * @request POST:/rangeForm/generateName
   */
  generateName = (data: PriceRangeFormVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/rangeForm/generateName`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义表单接口
   * @name GetCondition
   * @summary 根据表单id获取条件
   * @request GET:/rangeForm/getCondition
   */
  getCondition = (
    query: {
      /** @format int32 */
      id: number
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/rangeForm/getCondition`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new RangeFormAPI()
