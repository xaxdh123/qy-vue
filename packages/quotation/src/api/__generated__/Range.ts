import type { AjaxResult, CategoryBatch, PricePage, PriceRange, PriceRangeVO } from './data-contracts'
import request from './http-client'

class RangeAPI {
  /**
   * No description
   *
   * @tags 自定义区间模块
   * @name UpRange
   * @summary 修改区间
   * @request POST:/range/upRange
   */
  upRange = (data: PriceRangeVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/range/upRange`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义区间模块
   * @name SaveRange
   * @summary 新增区间列表
   * @request POST:/range/saveRange
   */
  saveRange = (data: PriceRangeVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/range/saveRange`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义区间模块
   * @name GetRangePage
   * @summary 分页查询区间列表
   * @request POST:/range/rangePage
   */
  getRangePage = (data: PricePage, configs = {}) =>
    request<PriceRange, AjaxResult>({
      url: `/range/rangePage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义区间模块
   * @name MoveCategory
   * @summary 批量移动区间分类
   * @request POST:/range/moveCategory
   */
  moveCategory = (data: CategoryBatch, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/range/moveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义区间模块
   * @name GetRange
   * @summary 查询区间详情
   * @request POST:/range/getRange
   */
  getRange = (data: PricePage, configs = {}) =>
    request<PriceRangeVO, AjaxResult>({
      url: `/range/getRange`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义区间模块
   * @name GetAttrCategoryList
   * @summary 获取属性分类
   * @request POST:/range/getAttrCategoryList
   */
  getAttrCategoryList = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/range/getAttrCategoryList`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 自定义区间模块
   * @name GetAllAttr
   * @summary 查询属性列表
   * @request POST:/range/getAllAttr
   */
  getAllAttr = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/range/getAllAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义区间模块
   * @name DelRange
   * @summary 删除区间列表
   * @request POST:/range/delRange
   */
  delRange = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/range/delRange`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义区间模块
   * @name GetAttrType
   * @summary 获取属性类型
   * @request GET:/range/getAttrType
   */
  getAttrType = (
    query: {
      /** @format int32 */
      num: number
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/range/getAttrType`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new RangeAPI()
