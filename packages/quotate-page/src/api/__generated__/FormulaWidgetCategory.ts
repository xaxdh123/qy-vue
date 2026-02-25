import type { AjaxResult, ProductExpansionFormulaWidgetCategory } from './data-contracts'
import request from './http-client'

class FormulaWidgetCategoryAPI {
  /**
   * No description
   *
   * @tags 展开公式分类的接口
   * @name UpCateGory
   * @summary 修改分类
   * @request POST:/formulaWidgetCategory/upCateGory
   */
  upCateGory = (data: ProductExpansionFormulaWidgetCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaWidgetCategory/upCateGory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开公式分类的接口
   * @name SaveCateGory
   * @summary 新增分类
   * @request POST:/formulaWidgetCategory/saveCateGory
   */
  saveCateGory = (data: ProductExpansionFormulaWidgetCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaWidgetCategory/saveCateGory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开公式分类的接口
   * @name DelCateGory
   * @summary 删除分类
   * @request POST:/formulaWidgetCategory/delCateGory
   */
  delCateGory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaWidgetCategory/delCateGory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 展开公式分类的接口
   * @name GetExpansionCategoryList
   * @summary 获取所有的分类列表
   * @request GET:/formulaWidgetCategory/getCategoryList
   */
  getExpansionCategoryList = (
    query?: {
      /** 关键字查询 */
      conditions?: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/formulaWidgetCategory/getCategoryList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new FormulaWidgetCategoryAPI()
