import type { AjaxResult, PriceFormulaTogetherCategory } from './data-contracts'
import request from './http-client'

class FormulaCombinationCategoryAPI {
  /**
   * No description
   *
   * @tags 公式分类模块
   * @name UpCombinationCategory
   * @summary 修改公式分类名称
   * @request POST:/formulaCombinationCategory/upCombinationCategory
   */
  upCombinationCategory = (data: PriceFormulaTogetherCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaCombinationCategory/upCombinationCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式分类模块
   * @name SaveCombinationCategory
   * @summary 新增公式分类
   * @request POST:/formulaCombinationCategory/saveCombinationCategory
   */
  saveCombinationCategory = (data: PriceFormulaTogetherCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaCombinationCategory/saveCombinationCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式分类模块
   * @name DelCombinationCategory
   * @summary 删除公式分类
   * @request POST:/formulaCombinationCategory/delCombinationCategory
   */
  delCombinationCategory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaCombinationCategory/delCombinationCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 公式分类模块
   * @name GetCombinationCategoryList
   * @summary 查询或者模糊查询所有公式分类
   * @request GET:/formulaCombinationCategory/getCombinationCategoryList
   */
  getCombinationCategoryList = (
    query?: {
      /** 模糊查询分类的名称 */
      conditions?: string
    },
    configs = {}
  ) =>
    request<PriceFormulaTogetherCategory, AjaxResult>({
      url: `/formulaCombinationCategory/getCombinationCategoryList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new FormulaCombinationCategoryAPI()
