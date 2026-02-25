import type { AjaxResult, PriceRangeCategory } from './data-contracts'
import request from './http-client'

class RangeCategoryAPI {
  /**
   * No description
   *
   * @tags 自定义区间分类模块
   * @name UpRangeCategory
   * @summary 修改分类名称
   * @request POST:/rangeCategory/upRangeCategory
   */
  upRangeCategory = (data: PriceRangeCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/rangeCategory/upRangeCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义区间分类模块
   * @name SaveRangeCategory
   * @summary 添加分类
   * @request POST:/rangeCategory/saveRangeCategory
   */
  saveRangeCategory = (data: PriceRangeCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/rangeCategory/saveRangeCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义区间分类模块
   * @name DelRangeCategory
   * @summary 删除分类
   * @request POST:/rangeCategory/delRangeCategory
   */
  delRangeCategory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/rangeCategory/delRangeCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义区间分类模块
   * @name GetRangeCategoryList
   * @summary 查询所有自定义区间分类列表
   * @request GET:/rangeCategory/getRangeCategoryList
   */
  getRangeCategoryList = (
    query?: {
      /** 模糊查询自定义区间分类列表 */
      conditions?: string
    },
    configs = {}
  ) =>
    request<PriceRangeCategory, AjaxResult>({
      url: `/rangeCategory/getRangeCategoryList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new RangeCategoryAPI()
