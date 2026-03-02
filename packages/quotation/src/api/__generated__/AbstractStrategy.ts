import type {
  AjaxResult,
  CategoryBatch,
  PriceAbstractStrategy,
  PriceAbstractStrategyVO,
  PriceAbstractStrategyValueVO,
  PricePage,
  StrategyValueBatchDTO,
  StrategyValueVO
} from './data-contracts'
import request from './http-client'

class AbstractStrategyAPI {
  /**
   * No description
   *
   * @tags 策略接口
   * @name UpStrategy
   * @summary 修改策略
   * @request POST:/abstractStrategy/upStrategy
   */
  upStrategy = (data: PriceAbstractStrategyVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategy/upStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略接口
   * @name UpStrategyTemp
   * @summary 替换策略下的公式及变量
   * @request POST:/abstractStrategy/upStrategyTemp
   */
  upStrategyTemp = (data: StrategyValueVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategy/upStrategyTemp`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略接口
   * @name SaveStrategy
   * @summary 新增策略
   * @request POST:/abstractStrategy/saveStrategy
   */
  saveStrategy = (data: PriceAbstractStrategyVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategy/saveStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略接口
   * @name MoveCategory
   * @summary 批量移动策略分类
   * @request POST:/abstractStrategy/moveCategory
   */
  moveCategory = (data: CategoryBatch, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategy/moveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略接口
   * @name GetStrategy
   * @summary 策略模板查询
   * @request POST:/abstractStrategy/getStrategy
   */
  getStrategy = (data: PricePage, configs = {}) =>
    request<PriceAbstractStrategyVO, AjaxResult>({
      url: `/abstractStrategy/getStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略接口
   * @name StrategyList
   * @summary 查询所有的策略列表
   * @request POST:/abstractStrategy/getStrategyList
   */
  strategyList = (data: PricePage, configs = {}) =>
    request<PriceAbstractStrategy, AjaxResult>({
      url: `/abstractStrategy/getStrategyList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略接口
   * @name GetStrategyDetails
   * @summary 分页获取策略详情
   * @request POST:/abstractStrategy/getStrategyDetails
   */
  getStrategyDetails = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategy/getStrategyDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略接口
   * @name DelStrategy
   * @summary 删除策略
   * @request POST:/abstractStrategy/delStrategy
   */
  delStrategy = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategy/delStrategy`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略接口
   * @name DefaultMateLoading
   * @summary 默认加载材质公式
   * @request POST:/abstractStrategy/defaultMateLoading
   */
  defaultMateLoading = (data: string[], configs = {}) =>
    request<PriceAbstractStrategyValueVO, AjaxResult>({
      url: `/abstractStrategy/defaultMateLoading`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略接口
   * @name DefaultCraftLoading
   * @summary 默认加载工艺公式
   * @request POST:/abstractStrategy/defaultCraftLoading
   */
  defaultCraftLoading = (data: string[], configs = {}) =>
    request<PriceAbstractStrategyValueVO, AjaxResult>({
      url: `/abstractStrategy/defaultCraftLoading`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略接口
   * @name BatchUpStrategyValue
   * @summary 批量新增策略关联公式
   * @request POST:/abstractStrategy/batchUpStrategyValue
   */
  batchUpStrategyValue = (data: StrategyValueBatchDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategy/batchUpStrategyValue`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new AbstractStrategyAPI()
