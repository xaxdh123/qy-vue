import type {
  AjaxResult,
  CategoryBatch,
  PriceFormAttributeVO,
  PriceFormVO,
  PriceFormulaTogether,
  PriceFormulaTogetherVO,
  PricePage,
  PricePublicFormModelVO,
  PriceRange,
  PriceVariable
} from './data-contracts'
import request from './http-client'

class FormulaTogetherAPI {
  /**
   * No description
   *
   * @tags 公式模块
   * @name UpCombination
   * @summary 修改公式
   * @request POST:/formulaTogether/upCombination
   */
  upCombination = (data: PriceFormulaTogetherVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/upCombination`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name SaveCombination
   * @summary 新增公式
   * @request POST:/formulaTogether/saveCombination
   */
  saveCombination = (data: PriceFormulaTogetherVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/saveCombination`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name MoveCategory
   * @summary 批量移动公式分类
   * @request POST:/formulaTogether/moveCategory
   */
  moveCategory = (data: CategoryBatch, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/moveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name InitAllFormulaRel
   * @request POST:/formulaTogether/initAllFormulaRel
   */
  initAllFormulaRel = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/initAllFormulaRel`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetVariable
   * @summary 获取公共变量分页
   * @request POST:/formulaTogether/getVariable
   */
  getVariable = (data: PricePage, configs = {}) =>
    request<PriceVariable, AjaxResult>({
      url: `/formulaTogether/getVariable`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetRange
   * @summary 获取自定义区间分页
   * @request POST:/formulaTogether/getRange
   */
  getRange = (data: PricePage, configs = {}) =>
    request<PriceRange, AjaxResult>({
      url: `/formulaTogether/getRange`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetPageByType
   * @summary 根据不同的类型返回不同的属性分页
   * @request POST:/formulaTogether/getPageByType
   */
  getPageByType = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/getPageByType`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetItemCitedBatch
   * @summary 获取子项被引用信息
   * @request POST:/formulaTogether/getItemCitedBatch
   */
  getItemCitedBatch = (
    query: {
      codeList: string[]
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/getItemCitedBatch`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetFunction
   * @summary 获取自定义函数分页
   * @request POST:/formulaTogether/getFunction
   */
  getFunction = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/getFunction`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetForm
   * @summary 获取表单入参分页
   * @request POST:/formulaTogether/getForm
   */
  getForm = (data: PricePage, configs = {}) =>
    request<PriceFormVO, AjaxResult>({
      url: `/formulaTogether/getForm`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetFormModel
   * @summary 获取计算模型分页
   * @request POST:/formulaTogether/getFormModel
   */
  getFormModel = (data: PricePage, configs = {}) =>
    request<PricePublicFormModelVO, AjaxResult>({
      url: `/formulaTogether/getFormModel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetCombinationPage
   * @summary 分页查询公式模板
   * @request POST:/formulaTogether/getCombinationPage
   */
  getCombinationPage = (data: PricePage, configs = {}) =>
    request<PriceFormulaTogether, AjaxResult>({
      url: `/formulaTogether/getCombinationPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetCombinationById
   * @summary 获取公式信息
   * @request POST:/formulaTogether/getCombinationById
   */
  getCombinationById = (data: PricePage, configs = {}) =>
    request<PriceFormulaTogetherVO, AjaxResult>({
      url: `/formulaTogether/getCombinationById`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetBoxVariable
   * @summary 获取中间箱变量分页
   * @request POST:/formulaTogether/getBoxVariable
   */
  getBoxVariable = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/getBoxVariable`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetAttr
   * @summary 获取外部入参
   * @request POST:/formulaTogether/getAttr
   */
  getAttr = (data: PricePage, configs = {}) =>
    request<PriceFormAttributeVO, AjaxResult>({
      url: `/formulaTogether/getAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetAttrCategory
   * @summary 获取外部入参分类列表
   * @request POST:/formulaTogether/getAttrCategory
   */
  getAttrCategory = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/getAttrCategory`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name DelCombinations
   * @summary 批量删除
   * @request POST:/formulaTogether/delCombinations
   */
  delCombinations = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/delCombinations`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * @description 提测公式复制
   *
   * @tags 公式模块
   * @name DeepCloneFormula
   * @request POST:/formulaTogether/deepCloneFormula
   */
  deepCloneFormula = (
    query: {
      sourceCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/deepCloneFormula`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name ChangeModelType
   * @request POST:/formulaTogether/changeModelType
   */
  changeModelType = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/changeModelType`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetTempFormulaInfo
   * @summary 获取替换公式详情
   * @request GET:/formulaTogether/getTempFormulaInfo
   */
  getTempFormulaInfo = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/getTempFormulaInfo`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetQuoteCount
   * @summary 获取报价系统数据统计
   * @request GET:/formulaTogether/getQuoteCount
   */
  getQuoteCount = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/getQuoteCount`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetItemCited
   * @summary 获取公式子项被引用信息
   * @request GET:/formulaTogether/getItemCited
   */
  getItemCited = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/getItemCited`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 公式模块
   * @name GetDeepDetail
   * @summary 深度获取公式详情
   * @request GET:/formulaTogether/getDeepDetail
   */
  getDeepDetail = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/getDeepDetail`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * @description 清除表单、模型入参
   *
   * @tags 公式模块
   * @name ClearParam
   * @request GET:/formulaTogether/clearParam
   */
  clearParam = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaTogether/clearParam`,
      method: 'GET',
      ...configs
    })
}

export default new FormulaTogetherAPI()
