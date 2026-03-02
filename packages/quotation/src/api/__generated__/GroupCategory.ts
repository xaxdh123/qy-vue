import type { AjaxResult, PriceFormulaInputParamGroupCategory } from './data-contracts'
import request from './http-client'

class GroupCategoryAPI {
  /**
   * No description
   *
   * @tags 实际入参分类接口
   * @name UpCategory
   * @summary 修改实际入参分类
   * @request POST:/groupCategory/upCategory
   */
  upCategory = (data: PriceFormulaInputParamGroupCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/groupCategory/upCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 实际入参分类接口
   * @name SaveCategory
   * @summary 新增实际入参分类
   * @request POST:/groupCategory/saveCategory
   */
  saveCategory = (data: PriceFormulaInputParamGroupCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/groupCategory/saveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 实际入参分类接口
   * @name DelCategory
   * @summary 删除实际入参分类
   * @request POST:/groupCategory/delCategory
   */
  delCategory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/groupCategory/delCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 实际入参分类接口
   * @name GetCategoryList
   * @summary 查询实际入参分类
   * @request GET:/groupCategory/getCategoryList
   */
  getCategoryList = (
    query?: {
      /** 模糊查询实际入参分类的名称或者是编码 */
      conditions?: string
    },
    configs = {}
  ) =>
    request<PriceFormulaInputParamGroupCategory, AjaxResult>({
      url: `/groupCategory/getCategoryList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new GroupCategoryAPI()
