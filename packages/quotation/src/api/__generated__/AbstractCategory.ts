import type { AjaxResult, PriceAbstractStrategyCategory } from './data-contracts'
import request from './http-client'

class AbstractCategoryAPI {
  /**
   * No description
   *
   * @tags 策略分类
   * @name UpStrategyCategory
   * @summary 修改策略分类名称
   * @request POST:/abstractCategory/upStrategyCategory
   */
  upStrategyCategory = (data: PriceAbstractStrategyCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractCategory/upStrategyCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略分类
   * @name SaveStrategyCategory
   * @summary 新增策略分类
   * @request POST:/abstractCategory/saveStrategyCategory
   */
  saveStrategyCategory = (data: PriceAbstractStrategyCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractCategory/saveStrategyCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略分类
   * @name DelStrategyCategory
   * @summary 删除策略分类
   * @request POST:/abstractCategory/delStrategyCategory
   */
  delStrategyCategory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractCategory/delStrategyCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略分类
   * @name GetCategoryList
   * @summary 获取所有的分类
   * @request GET:/abstractCategory/getCategoryList
   */
  getCategoryList = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<PriceAbstractStrategyCategory, AjaxResult>({
      url: `/abstractCategory/getCategoryList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new AbstractCategoryAPI()
