import type { AjaxResult, CategoryBatch, PricePage, ProductExpansionVO } from './data-contracts'
import request from './http-client'

class ExpansionAPI {
  /**
   * No description
   *
   * @tags 展开方式接口
   * @name UpExpansion
   * @summary 修改展开方式
   * @request POST:/expansion/upExpansion
   */
  upExpansion = (data: ProductExpansionVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansion/upExpansion`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开方式接口
   * @name SaveExpansion
   * @summary 新增展开方式
   * @request POST:/expansion/saveExpansion
   */
  saveExpansion = (data: ProductExpansionVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansion/saveExpansion`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开方式接口
   * @name MoveCategory
   * @summary 批量移动展开方式分类
   * @request POST:/expansion/moveCategory
   */
  moveCategory = (data: CategoryBatch, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansion/moveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开方式接口
   * @name GetUsedExpansion
   * @summary 获取已关联产品的展开方式及关联的展开公式列表
   * @request POST:/expansion/getUsedExpansion
   */
  getUsedExpansion = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansion/getUsedExpansion`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开方式接口
   * @name GetUnusedExpansion
   * @summary 获取未关联产品的展开方式及关联的展开公式列表
   * @request POST:/expansion/getUnusedExpansion
   */
  getUnusedExpansion = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansion/getUnusedExpansion`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开方式接口
   * @name GetFormulaRelProduct
   * @summary 获取展开公式关联的产品
   * @request POST:/expansion/getFormulaRelProduct
   */
  getFormulaRelProduct = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansion/getFormulaRelProduct`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 展开方式接口
   * @name GetExpansion
   * @summary 获取展开方式详情
   * @request POST:/expansion/getExpansion
   */
  getExpansion = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansion/getExpansion`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开方式接口
   * @name GetExpansionRelProduct
   * @summary 获取展开方式关联的产品
   * @request POST:/expansion/getExpansionRelProduct
   */
  getExpansionRelProduct = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansion/getExpansionRelProduct`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 展开方式接口
   * @name GetExpansionAndExpansionFormula
   * @summary 获取展开方式及关联的展开公式列表
   * @request POST:/expansion/getExpansionAndExpansionFormula
   */
  getExpansionAndExpansionFormula = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansion/getExpansionAndExpansionFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开方式接口
   * @name ExpansionPage
   * @summary 分页获取展开方式
   * @request POST:/expansion/expansionPage
   */
  expansionPage = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansion/expansionPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开方式接口
   * @name DelExpansion
   * @summary 删除展开方式
   * @request POST:/expansion/delExpansion
   */
  delExpansion = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansion/delExpansion`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new ExpansionAPI()
