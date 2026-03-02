import type { AjaxResult, PriceAbstractStrategyTreeCategory } from './data-contracts'
import request from './http-client'

class TreeCategoryAPI {
  /**
   * No description
   *
   * @tags 策略树分类接口
   * @name UpStrategyTreeCategory
   * @summary 修改策略分类名称
   * @request POST:/treeCategory/upStrategyTreeCategory
   */
  upStrategyTreeCategory = (data: PriceAbstractStrategyTreeCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/treeCategory/upStrategyTreeCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树分类接口
   * @name SaveStrategyTreeCategory
   * @summary 新增分类
   * @request POST:/treeCategory/saveStrategyTreeCategory
   */
  saveStrategyTreeCategory = (data: PriceAbstractStrategyTreeCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/treeCategory/saveStrategyTreeCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树分类接口
   * @name DelStrategyTreeCategory
   * @summary 删除策略分类
   * @request POST:/treeCategory/delStrategyTreeCategory
   */
  delStrategyTreeCategory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/treeCategory/delStrategyTreeCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树分类接口
   * @name GetCategoryList
   * @summary 获取所有的分类
   * @request GET:/treeCategory/getCategoryList
   */
  getCategoryList = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<PriceAbstractStrategyTreeCategory, AjaxResult>({
      url: `/treeCategory/getCategoryList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new TreeCategoryAPI()
