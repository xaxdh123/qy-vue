import type { AjaxResult, PriceProfitSheetCategory } from './data-contracts'
import request from './http-client'

class ProfitCategoryAPI {
  /**
   * No description
   *
   * @tags 利润表分类接口
   * @name UpdateCategory
   * @summary 修改利润表分类名称
   * @request POST:/profitCategory/update
   */
  updateCategory = (data: PriceProfitSheetCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profitCategory/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表分类接口
   * @name SaveStrategyCategory
   * @summary 新增利润表分类
   * @request POST:/profitCategory/save
   */
  saveStrategyCategory = (data: PriceProfitSheetCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profitCategory/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表分类接口
   * @name DelStrategyCategory
   * @summary 删除利润表分类
   * @request POST:/profitCategory/delete
   */
  delStrategyCategory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profitCategory/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表分类接口
   * @name GetCategoryList
   * @summary 获取所有的分类
   * @request GET:/profitCategory/list
   */
  getCategoryList = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<PriceProfitSheetCategory, AjaxResult>({
      url: `/profitCategory/list`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new ProfitCategoryAPI()
