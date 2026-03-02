import type { AjaxResult, PriceAbstractStrategyOrgCategory } from './data-contracts'
import request from './http-client'

class OrgCategoryAPI {
  /**
   * No description
   *
   * @tags 策略组分类接口
   * @name UpStrategyCategory
   * @summary 修改策略分类名称
   * @request POST:/OrgCategory/upStrategyCategory
   */
  upStrategyCategory = (data: PriceAbstractStrategyOrgCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/OrgCategory/upStrategyCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组分类接口
   * @name SaveStrategyCategory
   * @summary 新增策略分类
   * @request POST:/OrgCategory/saveStrategyCategory
   */
  saveStrategyCategory = (data: PriceAbstractStrategyOrgCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/OrgCategory/saveStrategyCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组分类接口
   * @name DelStrategyCategory
   * @summary 删除策略分类
   * @request POST:/OrgCategory/delStrategyCategory
   */
  delStrategyCategory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/OrgCategory/delStrategyCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组分类接口
   * @name GetCategoryList
   * @summary 获取所有的分类
   * @request GET:/OrgCategory/getCategoryList
   */
  getCategoryList = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<PriceAbstractStrategyOrgCategory, AjaxResult>({
      url: `/OrgCategory/getCategoryList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new OrgCategoryAPI()
