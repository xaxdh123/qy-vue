import type {
  AjaxResult,
  PricePage,
  PriceRoleStrategy,
  PriceRoleStrategyUserRelDTO,
  PriceRoleStrategyVO,
  UserQueryDTO
} from './data-contracts'
import request from './http-client'

class RoleStrategyAPI {
  /**
   * No description
   *
   * @tags 策略和角色
   * @name UserUnbind
   * @summary 用户解绑策略类型
   * @request POST:/roleStrategy/userUnbind
   */
  userUnbind = (data: PriceRoleStrategyUserRelDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/userUnbind`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name UserRel
   * @summary 用户关联策略类型
   * @request POST:/roleStrategy/userRel
   */
  userRel = (data: PriceRoleStrategyUserRelDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/userRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name UpStrategy
   * @summary 修改策略类型
   * @request POST:/roleStrategy/upRoleStrategy
   */
  upStrategy = (data: PriceRoleStrategy, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/upRoleStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name UpStrategyRole
   * @summary 修改策略关联角色
   * @request POST:/roleStrategy/upRoleStrategyRel
   */
  upStrategyRole = (data: PriceRoleStrategyVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/upRoleStrategyRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name GetUnRelUserList
   * @summary 未关联策略类型用户列表
   * @request POST:/roleStrategy/unRelUserList
   */
  getUnRelUserList = (data: UserQueryDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/unRelUserList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name SaveRel
   * @summary 新增策略类型
   * @request POST:/roleStrategy/saveRoleStrategy
   */
  saveRel = (data: PriceRoleStrategy, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/saveRoleStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name SaveRoleStrategyRel
   * @summary 新增策略关联角色
   * @request POST:/roleStrategy/saveRoleStrategyRel
   */
  saveRoleStrategyRel = (data: PriceRoleStrategyVO[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/saveRoleStrategyRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name GetRelUserList
   * @summary 已关联策略类型用户列表
   * @request POST:/roleStrategy/relUserList
   */
  getRelUserList = (data: UserQueryDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/relUserList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name GetStrategyPage
   * @summary 分页查询策略类型
   * @request POST:/roleStrategy/getRoleStrategyPage
   */
  getStrategyPage = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/getRoleStrategyPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name GetRoleStrategyList
   * @summary 获取权限策略列表
   * @request POST:/roleStrategy/getRoleStrategyList
   */
  getRoleStrategyList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/getRoleStrategyList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name GetRoleList
   * @summary 获取权限列表
   * @request POST:/roleStrategy/getRoleList
   */
  getRoleList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/getRoleList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name DelStrategy
   * @summary 删除策略类型
   * @request POST:/roleStrategy/delRoleStrategy
   */
  delStrategy = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/delRoleStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name DelStrategyRole
   * @summary 删除角色关联策略
   * @request POST:/roleStrategy/delRoleStrategyRel
   */
  delStrategyRole = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/delRoleStrategyRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略和角色
   * @name GetStrategyList
   * @summary 获取所有的策略类型
   * @request GET:/roleStrategy/getStrategyTypeList
   */
  getStrategyList = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/roleStrategy/getStrategyTypeList`,
      method: 'GET',
      ...configs
    })
}

export default new RoleStrategyAPI()
