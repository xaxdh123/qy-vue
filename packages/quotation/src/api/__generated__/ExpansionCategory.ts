import type { AjaxResult, ProductExpansionCategory } from './data-contracts'
import request from './http-client'

class ExpansionCategoryAPI {
  /**
   * No description
   *
   * @tags 展开方式的分类接口
   * @name UpCateGory
   * @summary 修改分类
   * @request POST:/expansionCategory/upCateGory
   */
  upCateGory = (data: ProductExpansionCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionCategory/upCateGory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开方式的分类接口
   * @name SaveCateGory
   * @summary 新增分类
   * @request POST:/expansionCategory/saveCateGory
   */
  saveCateGory = (data: ProductExpansionCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionCategory/saveCateGory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开方式的分类接口
   * @name DelCateGory
   * @summary 删除分类
   * @request POST:/expansionCategory/delCateGory
   */
  delCateGory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionCategory/delCateGory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开方式的分类接口
   * @name GetExpansionCategoryList
   * @summary 获取所有的分类列表
   * @request GET:/expansionCategory/getCategoryList
   */
  getExpansionCategoryList = (
    query?: {
      /** 关键字查询 */
      conditions?: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionCategory/getCategoryList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new ExpansionCategoryAPI()
