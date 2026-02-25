import type { AjaxResult, PricePage, ProfitOrgRelDTO, ProfitSheetCopyDTO, ProfitSheetDTO } from './data-contracts'
import request from './http-client'

class ProfitAPI {
  /**
   * No description
   *
   * @tags 利润表模块
   * @name UpSheet
   * @summary 修改表单
   * @request POST:/profit/update
   */
  upSheet = (data: ProfitSheetDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name SaveVariable
   * @summary 新增表单
   * @request POST:/profit/save
   */
  saveVariable = (data: ProfitSheetDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name GetSheetPage
   * @summary 分页查询利润表
   * @request POST:/profit/page
   */
  getSheetPage = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name DelSheet
   * @summary 批量删除表单
   * @request POST:/profit/delete
   */
  delSheet = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name CopyProfitSheet
   * @summary 复制利润表
   * @request POST:/profit/copyProfitSheet
   */
  copyProfitSheet = (data: ProfitSheetCopyDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/copyProfitSheet`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name BatchRelOrg
   * @summary 利润表批量关联策略组
   * @request POST:/profit/batchRelOrg
   */
  batchRelOrg = (data: ProfitOrgRelDTO[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/batchRelOrg`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name Test
   * @request GET:/profit/test
   */
  test = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/test`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name GetSheetDetails
   * @summary 查询表单详细信息
   * @request GET:/profit/details
   */
  getSheetDetails = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/details`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new ProfitAPI()
