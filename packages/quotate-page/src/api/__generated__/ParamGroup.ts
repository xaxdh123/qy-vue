import type { AjaxResult, CategoryBatch, PriceFormulaInputParamGroupVO, PricePage } from './data-contracts'
import request from './http-client'

class ParamGroupAPI {
  /**
   * No description
   *
   * @tags 实际入参接口
   * @name UpParamGroupVo
   * @summary 修改实际入参
   * @request POST:/paramGroup/upParamGroupVO
   */
  upParamGroupVo = (data: PriceFormulaInputParamGroupVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/paramGroup/upParamGroupVO`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 实际入参接口
   * @name SaveParamGroup
   * @summary 新增实际入参
   * @request POST:/paramGroup/saveParamGroup
   */
  saveParamGroup = (data: PriceFormulaInputParamGroupVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/paramGroup/saveParamGroup`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 实际入参接口
   * @name MoveCategory
   * @summary 批量移动实际入参分类
   * @request POST:/paramGroup/moveCategory
   */
  moveCategory = (data: CategoryBatch, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/paramGroup/moveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 实际入参接口
   * @name GetParamGroups
   * @summary 分页查询实际入参
   * @request POST:/paramGroup/getParamGroups
   */
  getParamGroups = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/paramGroup/getParamGroups`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 实际入参接口
   * @name GetParamGroupsVoPage
   * @summary 分页查询实际入参详情
   * @request POST:/paramGroup/getParamGroupsVOPage
   */
  getParamGroupsVoPage = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/paramGroup/getParamGroupsVOPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 实际入参接口
   * @name GetParamGroupVo
   * @summary 获取实际入参详情
   * @request POST:/paramGroup/getParamGroupVO
   */
  getParamGroupVo = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/paramGroup/getParamGroupVO`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 实际入参接口
   * @name DelParamGroup
   * @summary 删除实际入参
   * @request POST:/paramGroup/delParamGroup
   */
  delParamGroup = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/paramGroup/delParamGroup`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new ParamGroupAPI()
