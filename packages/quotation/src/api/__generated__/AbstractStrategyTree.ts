import type {
  AjaxResult,
  CategoryBatch,
  CopyTreeDTO,
  PricePage,
  StrategyTreeDeepCloneDTO,
  StrategyTreeProfitBatchDTO,
  StrategyTreeUpDTO,
  TreeQuoteDTO
} from './data-contracts'
import request from './http-client'

class AbstractStrategyTreeAPI {
  /**
   * No description
   *
   * @tags 策略树接口
   * @name UpTreeProfit
   * @summary 修改策略树利润
   * @request POST:/abstractStrategyTree/upTreeProfit
   */
  upTreeProfit = (data: StrategyTreeUpDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/upTreeProfit`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name UpTreeProfitBatch
   * @summary 批量修改策略树利润
   * @request POST:/abstractStrategyTree/upTreeProfitBatch
   */
  upTreeProfitBatch = (data: StrategyTreeProfitBatchDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/upTreeProfitBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name UpTreeArrangeType
   * @summary 策略树更新加工类型
   * @request POST:/abstractStrategyTree/upTreeArrangeType
   */
  upTreeArrangeType = (data: StrategyTreeUpDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/upTreeArrangeType`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name UpStrategyTree
   * @summary 修改策略树
   * @request POST:/abstractStrategyTree/upStrategyTree
   */
  upStrategyTree = (data: StrategyTreeUpDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/upStrategyTree`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name TreeRelProfitForm
   * @summary 策略树关联利润表
   * @request POST:/abstractStrategyTree/treeRelProfitForm
   */
  treeRelProfitForm = (data: StrategyTreeUpDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/treeRelProfitForm`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name SaveStrategyTree
   * @summary 新增策略树
   * @request POST:/abstractStrategyTree/saveStrategyTree
   */
  saveStrategyTree = (data: StrategyTreeUpDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/saveStrategyTree`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name QuoteTreeFormula
   * @summary 策略树内公式测价
   * @request POST:/abstractStrategyTree/quoteTreeFormula
   */
  quoteTreeFormula = (data: TreeQuoteDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/quoteTreeFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name MoveCategory
   * @summary 批量移动策略树分类
   * @request POST:/abstractStrategyTree/moveCategory
   */
  moveCategory = (data: CategoryBatch, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/moveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name GetStrategyTree
   * @summary 查询策略树
   * @request POST:/abstractStrategyTree/getStrategyTree
   */
  getStrategyTree = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/getStrategyTree`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name GetStrategyTreeList
   * @summary 分页查询策略树
   * @request POST:/abstractStrategyTree/getStrategyTreeList
   */
  getStrategyTreeList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/getStrategyTreeList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name DelStrategyTree
   * @summary 删除策略树
   * @request POST:/abstractStrategyTree/delStrategyTree
   */
  delStrategyTree = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/delStrategyTree`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name DeepCloneTree
   * @summary 提测策略树复制
   * @request POST:/abstractStrategyTree/deepCloneTree
   */
  deepCloneTree = (data: StrategyTreeDeepCloneDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/deepCloneTree`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name CopyStrategyTree
   * @summary 复制策略树
   * @request POST:/abstractStrategyTree/copyStrategyTree
   */
  copyStrategyTree = (data: CopyTreeDTO[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/copyStrategyTree`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name GetTreeStrategyDetail
   * @summary 获取策略树策略详情
   * @request GET:/abstractStrategyTree/getTreeStrategyDetail
   */
  getTreeStrategyDetail = (
    query: {
      treeCode?: string
      strategyCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/getTreeStrategyDetail`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name GetTreeProfit
   * @summary 获取策略树利润
   * @request GET:/abstractStrategyTree/getTreeProfit
   */
  getTreeProfit = (
    query: {
      treeCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/getTreeProfit`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 策略树接口
   * @name GetAllTypeList
   * @request GET:/abstractStrategyTree/getArrangeTypeList
   */
  getAllTypeList = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/abstractStrategyTree/getArrangeTypeList`,
      method: 'GET',
      ...configs
    })
}

export default new AbstractStrategyTreeAPI()
