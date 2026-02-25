import type {
  AjaxResult,
  BasePage,
  EstimatedDeliveryTimeStrategyCategory,
  EstimatedDeliveryTimeStrategyDTO
} from './data-contracts'
import request from './http-client'

class DeliveryAPI {
  /**
   * No description
   *
   * @tags 预计发货时间策略模块
   * @name UpdateStrategy
   * @summary 修改预计发货时间策略
   * @request POST:/delivery/strategy/update
   */
  updateStrategy = (data: EstimatedDeliveryTimeStrategyDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/delivery/strategy/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 预计发货时间策略模块
   * @name SaveStrategy
   * @summary 保存预计发货时间策略
   * @request POST:/delivery/strategy/save
   */
  saveStrategy = (data: EstimatedDeliveryTimeStrategyDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/delivery/strategy/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 预计发货时间策略模块
   * @name GetStrategyPage
   * @summary 获取策略列表（带分页查询）
   * @request POST:/delivery/strategy/page
   */
  getStrategyPage = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/delivery/strategy/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 预计发货时间策略模块
   * @name GetStrategyDetail
   * @summary 获取预计发货时间策略详情
   * @request POST:/delivery/strategy/getDetail
   */
  getStrategyDetail = (
    query: {
      /** @format int64 */
      strategyId: number
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/delivery/strategy/getDetail`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 预计发货时间策略模块
   * @name DeleteStrategy
   * @summary 批量删除策略
   * @request POST:/delivery/strategy/delete
   */
  deleteStrategy = (data: number[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/delivery/strategy/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 预计发货时间策略模块
   * @name CalculateDeliveryTime
   * @summary 计算预计发货时间
   * @request POST:/delivery/strategy/calculate
   */
  calculateDeliveryTime = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/delivery/strategy/calculate`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 预计发货时间策略分类模块
   * @name UpdateCategory
   * @summary 修改分类名称
   * @request POST:/delivery/category/update
   */
  updateCategory = (data: EstimatedDeliveryTimeStrategyCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/delivery/category/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 预计发货时间策略分类模块
   * @name SaveCategory
   * @summary 新增策略分类
   * @request POST:/delivery/category/save
   */
  saveCategory = (data: EstimatedDeliveryTimeStrategyCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/delivery/category/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 预计发货时间策略分类模块
   * @name DeleteCategory
   * @summary 删除分类
   * @request POST:/delivery/category/delete
   */
  deleteCategory = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/delivery/category/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 预计发货时间策略分类模块
   * @name FormCategoryList
   * @summary 查询所有策略分类
   * @request GET:/delivery/category/list
   */
  formCategoryList = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/delivery/category/list`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new DeliveryAPI()
