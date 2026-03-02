import type {
  ProduceArrangeOrderSourceQo,
  ProduceArrangeSourceRule,
  ProduceArrangeSourceRuleQo,
  RObject
} from './data-contracts'
import request from './http-client'

class SourceAPI {
  /**
   * No description
   *
   * @tags 原材料模块
   * @name UpdateSourceRule
   * @summary 修改原材料规则
   * @request POST:/source/updateSourceRule
   */
  updateSourceRule = (data: ProduceArrangeSourceRule, configs = {}) =>
    request<RObject, any>({
      url: `/source/updateSourceRule`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 原材料模块
   * @name SetSourceStatus
   * @summary 更新材料状态
   * @request POST:/source/setSourceStatus
   */
  setSourceStatus = (data: ProduceArrangeOrderSourceQo, configs = {}) =>
    request<RObject, any>({
      url: `/source/setSourceStatus`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 原材料模块
   * @name GetSourceRuleList
   * @summary 原材料规则列表
   * @request POST:/source/getSourceRuleList
   */
  getSourceRuleList = (data: ProduceArrangeSourceRuleQo, configs = {}) =>
    request<RObject, any>({
      url: `/source/getSourceRuleList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 原材料模块
   * @name GetSourceList
   * @summary 获取生产大版和原材料
   * @request POST:/source/getSourceList
   */
  getSourceList = (data: ProduceArrangeOrderSourceQo, configs = {}) =>
    request<RObject, any>({
      url: `/source/getSourceList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 原材料模块
   * @name GetSourceListByIds
   * @summary ids获取原材料
   * @request POST:/source/getSourceListByIds
   */
  getSourceListByIds = (data: ProduceArrangeOrderSourceQo, configs = {}) =>
    request<RObject, any>({
      url: `/source/getSourceListByIds`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 原材料模块
   * @name DeleteSourceRule
   * @summary 删除原材料规则
   * @request POST:/source/deleteSourceRule
   */
  deleteSourceRule = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/source/deleteSourceRule`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 原材料模块
   * @name AllocateSource
   * @summary 分配原材料
   * @request POST:/source/allocateSource
   */
  allocateSource = (data: ProduceArrangeOrderSourceQo, configs = {}) =>
    request<RObject, any>({
      url: `/source/allocateSource`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 原材料模块
   * @name AddSourceRule
   * @summary 新增原材料规则
   * @request POST:/source/addSourceRule
   */
  addSourceRule = (data: ProduceArrangeSourceRule, configs = {}) =>
    request<RObject, any>({
      url: `/source/addSourceRule`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 原材料模块
   * @name GetSourceSkuList
   * @summary 获取原材料SKU
   * @request GET:/source/getSourceSkuList
   */
  getSourceSkuList = (configs = {}) =>
    request<RObject, any>({
      url: `/source/getSourceSkuList`,
      method: 'GET',
      ...configs
    })
}

export default new SourceAPI()
