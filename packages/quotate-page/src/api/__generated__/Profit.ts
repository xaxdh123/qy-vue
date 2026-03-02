import type {
  AjaxResult,
  PricePage,
  ProfitFormCopyDTO,
  ProfitFormDTO,
  ProfitTreeRelDTO,
  ProfitUserRelDTO,
  UserQueryDTO
} from './data-contracts'
import request from './http-client'

class ProfitAPI {
  /**
   * No description
   *
   * @tags 利润表模块
   * @name UserUnbind
   * @summary 用户解绑利润表
   * @request POST:/profit/userUnbind
   */
  userUnbind = (data: ProfitUserRelDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/userUnbind`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name UserRel
   * @summary 用户关联利润表
   * @request POST:/profit/userRel
   */
  userRel = (data: ProfitUserRelDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/userRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name UpForm
   * @summary 修改表单
   * @request POST:/profit/update
   */
  upForm = (data: ProfitFormDTO, configs = {}) =>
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
   * @name GetUnRelUserList
   * @summary 未关联利润表用户列表
   * @request POST:/profit/unRelUserList
   */
  getUnRelUserList = (data: UserQueryDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/unRelUserList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name TreeRel
   * @summary 利润表关联策略树
   * @request POST:/profit/treeRel
   */
  treeRel = (data: ProfitTreeRelDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/treeRel`,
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
  saveVariable = (data: ProfitFormDTO, configs = {}) =>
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
   * @name GetRelUserList
   * @summary 已关联利润表用户列表
   * @request POST:/profit/relUserList
   */
  getRelUserList = (data: UserQueryDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/relUserList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name GetFormPage
   * @summary 分页查询利润表
   * @request POST:/profit/page
   */
  getFormPage = (data: PricePage, configs = {}) =>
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
   * @name DelForm
   * @summary 批量删除表单
   * @request POST:/profit/delete
   */
  delForm = (data: string[], configs = {}) =>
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
   * @name CopyProfitForm
   * @summary 复制利润表
   * @request POST:/profit/copyProfitForm
   */
  copyProfitForm = (data: ProfitFormCopyDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/profit/copyProfitForm`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 利润表模块
   * @name GetFormDetails
   * @summary 查询表单详细信息
   * @request GET:/profit/details
   */
  getFormDetails = (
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
