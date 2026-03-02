import type { AjaxResult, CategoryBatch, PricePage, ProductExpansionFormulaWidgetVO } from './data-contracts'
import request from './http-client'

class ExpansionFormulaWidgetAPI {
  /**
   * No description
   *
   * @tags 展开公式接口
   * @name UpExpansionFormula
   * @summary 修改展开公式
   * @request POST:/expansionFormulaWidget/upExpansionFormula
   */
  upExpansionFormula = (data: ProductExpansionFormulaWidgetVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionFormulaWidget/upExpansionFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开公式接口
   * @name SaveExpansionFormula
   * @summary 新增展开公式
   * @request POST:/expansionFormulaWidget/saveExpansionFormula
   */
  saveExpansionFormula = (data: ProductExpansionFormulaWidgetVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionFormulaWidget/saveExpansionFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开公式接口
   * @name MoveCategory
   * @summary 批量移动展开公式分类
   * @request POST:/expansionFormulaWidget/moveCategory
   */
  moveCategory = (data: CategoryBatch, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionFormulaWidget/moveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开公式接口
   * @name GetUsedExpansionFormulaList
   * @summary 获取已被关联的展开公式分页详情
   * @request POST:/expansionFormulaWidget/getUsedExpansionFormulaList
   */
  getUsedExpansionFormulaList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionFormulaWidget/getUsedExpansionFormulaList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开公式接口
   * @name GetUnusedExpansionFormulaList
   * @summary 获取未关联过的展开公式分页详情
   * @request POST:/expansionFormulaWidget/getUnusedExpansionFormulaList
   */
  getUnusedExpansionFormulaList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionFormulaWidget/getUnusedExpansionFormulaList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开公式接口
   * @name GetExpansionFormula
   * @summary 获取展开公式详情
   * @request POST:/expansionFormulaWidget/getExpansionFormula
   */
  getExpansionFormula = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionFormulaWidget/getExpansionFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开公式接口
   * @name ExpansionFormulaPage
   * @summary 分页获取展开公式
   * @request POST:/expansionFormulaWidget/expansionFormulaPage
   */
  expansionFormulaPage = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionFormulaWidget/expansionFormulaPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开公式接口
   * @name DelExpansionFormula
   * @summary 删除展开公式
   * @request POST:/expansionFormulaWidget/delExpansionFormula
   */
  delExpansionFormula = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/expansionFormulaWidget/delExpansionFormula`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new ExpansionFormulaWidgetAPI()
