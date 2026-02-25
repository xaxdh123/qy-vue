import type { AjaxResult, PriceVariableCategory } from './data-contracts'
import request from './http-client'

class PriceVariableCategoryAPI {
  /**
   * No description
   *
   * @tags 公共变量分类模块
   * @name UpVariableCategory
   * @summary 修改公共变量分类名
   * @request POST:/priceVariableCategory/upVariableCategory
   */
  upVariableCategory = (data: PriceVariableCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceVariableCategory/upVariableCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公共变量分类模块
   * @name SaveFormCategory
   * @summary 新增公共变量分类
   * @request POST:/priceVariableCategory/savaVariableCategory
   */
  saveFormCategory = (data: PriceVariableCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceVariableCategory/savaVariableCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公共变量分类模块
   * @name DelVariableCategory
   * @summary 删除公共变量分类
   * @request POST:/priceVariableCategory/delVariableCategory
   */
  delVariableCategory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceVariableCategory/delVariableCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公共变量分类模块
   * @name VariableCategoryList
   * @summary 查询所有公共变量分类
   * @request GET:/priceVariableCategory/variableCategoryList
   */
  variableCategoryList = (
    query?: {
      /** 模糊查询所有的公共变量的分类条件 */
      conditions?: string
    },
    configs = {}
  ) =>
    request<PriceVariableCategory, AjaxResult>({
      url: `/priceVariableCategory/variableCategoryList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new PriceVariableCategoryAPI()
