import type {
  AjaxResult,
  BasePage,
  CategoryBatch,
  JsonNode,
  OrgBatchTreesDTO,
  PriceAbstractStrategyOrg,
  PriceAbstractStrategyOrgProductRelVO,
  PriceAbstractStrategyOrgVO,
  PricePage
} from './data-contracts'
import request from './http-client'

class OrgAPI {
  /**
   * No description
   *
   * @tags 策略组
   * @name UpOrg
   * @summary 修改策略组
   * @request POST:/org/upOrg
   */
  upOrg = (data: PriceAbstractStrategyOrgVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/org/upOrg`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组
   * @name SynRegister
   * @summary 策略组同步缓存
   * @request POST:/org/synRegister
   */
  synRegister = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/org/synRegister`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组
   * @name SaveOrg
   * @summary 新增策略组
   * @request POST:/org/saveOrg
   */
  saveOrg = (data: PriceAbstractStrategyOrgVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/org/saveOrg`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组
   * @name SaveOrgBindProducts
   * @summary 新增策略组和产品的绑定
   * @request POST:/org/saveOrgBindProducts
   */
  saveOrgBindProducts = (data: PriceAbstractStrategyOrgProductRelVO[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/org/saveOrgBindProducts`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组
   * @name MoveCategory
   * @summary 批量移动策略组分类
   * @request POST:/org/moveCategory
   */
  moveCategory = (data: CategoryBatch, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/org/moveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组
   * @name GetOrg
   * @summary 获取策略组的详细数据
   * @request POST:/org/getOrg
   */
  getOrg = (data: PricePage, configs = {}) =>
    request<PriceAbstractStrategyOrgVO, AjaxResult>({
      url: `/org/getOrg`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组
   * @name GetOrgSheetList
   * @summary 分页查询策略组关联利润表
   * @request POST:/org/getOrgSheetList
   */
  getOrgSheetList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/org/getOrgSheetList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组
   * @name GetOrgList
   * @summary 分页查询策略组
   * @request POST:/org/getOrgList
   */
  getOrgList = (data: PricePage, configs = {}) =>
    request<PriceAbstractStrategyOrg, AjaxResult>({
      url: `/org/getOrgList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组
   * @name GetEffectCraft
   * @summary 获取工艺列表
   * @request POST:/org/effectCraftList
   */
  getEffectCraft = (data: BasePage, configs = {}) =>
    request<JsonNode, AjaxResult>({
      url: `/org/effectCraftList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组
   * @name DelOrg
   * @summary 删除策略组
   * @request POST:/org/delOrg
   */
  delOrg = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/org/delOrg`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略组
   * @name BatchSaveOrgTrees
   * @summary 批量新增策略组策略树
   * @request POST:/org/batchSaveOrgTrees
   */
  batchSaveOrgTrees = (data: OrgBatchTreesDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/org/batchSaveOrgTrees`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new OrgAPI()
