import type {
  AjaxResult,
  BaseList,
  BasePage,
  LogisticsCalc,
  LogisticsCostStrategyCategory,
  LogisticsCostStrategyVo,
  LogisticsExpressCategory,
  LogisticsExpressCompanyVo,
  LogisticsNetworkDotCategory,
  LogisticsNetworkDotVo
} from './data-contracts'
import request from './http-client'

class LogisticsAPI {
  /**
   * No description
   *
   * @tags 物流模块
   * @name UpdateStrategy
   * @summary 修改物流策略
   * @request POST:/logistics/updateStrategy
   */
  updateStrategy = (data: LogisticsCostStrategyVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/updateStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name UpdateStrategyCategory
   * @summary 修改物流策略分类
   * @request POST:/logistics/updateStrategyCategory
   */
  updateStrategyCategory = (data: LogisticsCostStrategyCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/updateStrategyCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name UpdateNetworkDot
   * @summary 修改物流网点
   * @request POST:/logistics/updateNetworkDot
   */
  updateNetworkDot = (data: LogisticsNetworkDotVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/updateNetworkDot`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name UpdateNetworkDotCategory
   * @summary 修改物流网点分类
   * @request POST:/logistics/updateNetworkDotCategory
   */
  updateNetworkDotCategory = (data: LogisticsNetworkDotCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/updateNetworkDotCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name UpdateExpress
   * @summary 修改快递公司
   * @request POST:/logistics/updateExpress
   */
  updateExpress = (data: LogisticsExpressCompanyVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/updateExpress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name UpdateExpressCategory
   * @summary 修改快递公司分类
   * @request POST:/logistics/updateExpressCategory
   */
  updateExpressCategory = (data: LogisticsExpressCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/updateExpressCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name SaveStrategy
   * @summary 新增物流策略
   * @request POST:/logistics/saveStrategy
   */
  saveStrategy = (data: LogisticsCostStrategyVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/saveStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name SaveStrategyCategory
   * @summary 新增物流策略分类列表
   * @request POST:/logistics/saveStrategyCategory
   */
  saveStrategyCategory = (data: LogisticsCostStrategyCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/saveStrategyCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name SaveNetworkDot
   * @summary 新增物流网点
   * @request POST:/logistics/saveNetworkDot
   */
  saveNetworkDot = (data: LogisticsNetworkDotVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/saveNetworkDot`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name SaveNetworkDotCategory
   * @summary 新增物流网点分类列表
   * @request POST:/logistics/saveNetworkDotCategory
   */
  saveNetworkDotCategory = (data: LogisticsNetworkDotCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/saveNetworkDotCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name SaveExpress
   * @summary 新增快递公司
   * @request POST:/logistics/saveExpress
   */
  saveExpress = (data: LogisticsExpressCompanyVo, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/saveExpress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name SaveExpressCategory
   * @summary 新增快递公司分类列表
   * @request POST:/logistics/saveExpressCategory
   */
  saveExpressCategory = (data: LogisticsExpressCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/saveExpressCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name RemoveStrategy
   * @summary 真删除物流策略
   * @request POST:/logistics/removeStrategy
   */
  removeStrategy = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/removeStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name RemoveNetworkDot
   * @summary 真删除物流网点
   * @request POST:/logistics/removeNetworkDot
   */
  removeNetworkDot = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/removeNetworkDot`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name RemoveExpress
   * @summary 真删除快递公司
   * @request POST:/logistics/removeExpress
   */
  removeExpress = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/removeExpress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name ReductionStrategy
   * @summary 还原物流策略
   * @request POST:/logistics/reductionStrategy
   */
  reductionStrategy = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/reductionStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name ReductionNetworkDot
   * @summary 还原物流网点
   * @request POST:/logistics/reductionNetworkDot
   */
  reductionNetworkDot = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/reductionNetworkDot`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name ReductionExpress
   * @summary 还原快递公司
   * @request POST:/logistics/reductionExpress
   */
  reductionExpress = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/reductionExpress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name MoveStrategyBatch
   * @summary 批量移动物流策略分类
   * @request POST:/logistics/moveStrategyBatch
   */
  moveStrategyBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/moveStrategyBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name MoveNetworkDotBatch
   * @summary 批量物流网点分类
   * @request POST:/logistics/moveNetworkDotBatch
   */
  moveNetworkDotBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/moveNetworkDotBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name MoveExpressBatch
   * @summary 批量快递公司分类
   * @request POST:/logistics/moveExpressBatch
   */
  moveExpressBatch = (data: BaseList, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/moveExpressBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name LogisticsCalc
   * @request POST:/logistics/logisticsCalc
   */
  logisticsCalc = (data: LogisticsCalc, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/logisticsCalc`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name LogisticsCalcByStrategy
   * @request POST:/logistics/logisticsCalcByStrategy
   */
  logisticsCalcByStrategy = (data: LogisticsCalc, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/logisticsCalcByStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name LogisticsCalcBatch
   * @request POST:/logistics/logisticsCalcByStrategyBatch
   */
  logisticsCalcBatch = (data: LogisticsCalc[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/logisticsCalcByStrategyBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name LogisticsCalcBach
   * @request POST:/logistics/logisticsCalcBach
   */
  logisticsCalcBach = (data: LogisticsCalc[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/logisticsCalcBach`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetStrategyList
   * @summary 获取物流策略列表
   * @request POST:/logistics/getStrategyList
   */
  getStrategyList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/getStrategyList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetStrategyDetails
   * @summary 获取物流策略详情
   * @request POST:/logistics/getStrategyDetails
   */
  getStrategyDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/getStrategyDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetStrategyCategory
   * @summary 获取物流策略分类列表
   * @request POST:/logistics/getStrategyCategory
   */
  getStrategyCategory = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/getStrategyCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetNetworkDotList
   * @summary 获取物流网点分页列表
   * @request POST:/logistics/getNetworkDotList
   */
  getNetworkDotList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/getNetworkDotList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetNetworkDotDetails
   * @summary 获取物流网点详情
   * @request POST:/logistics/getNetworkDotDetails
   */
  getNetworkDotDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/getNetworkDotDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetNetworkDotCategory
   * @summary 获取物流网点分类列表
   * @request POST:/logistics/getNetworkDotCategory
   */
  getNetworkDotCategory = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/getNetworkDotCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetExpressList
   * @summary 获取快递公司分页列表
   * @request POST:/logistics/getExpressList
   */
  getExpressList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/getExpressList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetExpressDetails
   * @summary 获取快递公司详情
   * @request POST:/logistics/getExpressDetails
   */
  getExpressDetails = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/getExpressDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetExpressCategory
   * @summary 获取快递公司分类列表
   * @request POST:/logistics/getExpressCategory
   */
  getExpressCategory = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/getExpressCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name DeleteStrategy
   * @summary 批量删除物流策略
   * @request POST:/logistics/deleteStrategy
   */
  deleteStrategy = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/deleteStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name DeleteStrategyCategory
   * @summary 删除物流策略分类
   * @request POST:/logistics/deleteStrategyCategory
   */
  deleteStrategyCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/deleteStrategyCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name DeleteNetworkDot
   * @summary 批量删除物流网点
   * @request POST:/logistics/deleteNetworkDot
   */
  deleteNetworkDot = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/deleteNetworkDot`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name DeleteNetworkDotCategory
   * @summary 删除物流网点分类
   * @request POST:/logistics/deleteNetworkDotCategory
   */
  deleteNetworkDotCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/deleteNetworkDotCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name DeleteExpress
   * @summary 批量删除快递公司
   * @request POST:/logistics/deleteExpress
   */
  deleteExpress = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/deleteExpress`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name DeleteExpressCategory
   * @summary 删除快递公司分类
   * @request POST:/logistics/deleteExpressCategory
   */
  deleteExpressCategory = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/deleteExpressCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetStrategyChildCategory
   * @summary 获取物流策略分类及其下面子分类
   * @request GET:/logistics/getStrategyChildCategory
   */
  getStrategyChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/logistics/getStrategyChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetNetworkDotChildCategory
   * @summary 获取物流网点分类及其下面子分类
   * @request GET:/logistics/getNetworkDotChildCategory
   */
  getNetworkDotChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/logistics/getNetworkDotChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetExpressTreeList
   * @summary 获取快递公司树列表
   * @request GET:/logistics/getExpressTreeList
   */
  getExpressTreeList = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/getExpressTreeList`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetExpressChildCategory
   * @summary 获取快递公司分类及其下面子分类
   * @request GET:/logistics/getExpressChildCategory
   */
  getExpressChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/logistics/getExpressChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 物流模块
   * @name GetExpressList2
   * @summary 获取快递公司列表(不分页)
   * @request GET:/logistics/getExpressAllList
   * @originalName getExpressList
   * @duplicate
   */
  getExpressList2 = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/logistics/getExpressAllList`,
      method: 'GET',
      ...configs
    })
}

export default new LogisticsAPI()
