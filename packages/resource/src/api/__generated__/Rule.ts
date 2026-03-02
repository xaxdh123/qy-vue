import type { AjaxResult, PageDTO, WorkRecordRule } from './data-contracts'
import request from './http-client'

class RuleAPI {
  /**
   * No description
   *
   * @tags 班次管理
   * @name UpdateRule
   * @summary 更新工作规则
   * @request POST:/rule/update
   */
  updateRule = (data: WorkRecordRule, configs = {}) =>
    request<AjaxResult, any>({
      url: `/rule/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 班次管理
   * @name SaveRule
   * @summary 创建工作规则
   * @request POST:/rule/save
   */
  saveRule = (data: WorkRecordRule, configs = {}) =>
    request<AjaxResult, any>({
      url: `/rule/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 班次管理
   * @name GetRulePage
   * @summary 分页获取工作规则
   * @request POST:/rule/page
   */
  getRulePage = (data: PageDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/rule/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 班次管理
   * @name DeleteRule
   * @summary 删除工作规则
   * @request POST:/rule/delete
   */
  deleteRule = (data: number[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/rule/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 班次管理
   * @name GetRuleDetail
   * @summary 获取工作规则
   * @request GET:/rule/{id}
   */
  getRuleDetail = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/rule/${id}`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 班次管理
   * @name GetRuleList
   * @summary 获取工作规则列表
   * @request GET:/rule/list
   */
  getRuleList = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/rule/list`,
      method: 'GET',
      ...configs
    })
}

export default new RuleAPI()
