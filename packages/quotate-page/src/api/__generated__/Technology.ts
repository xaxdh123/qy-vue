import type { AjaxResult, PricePage, ProductEffectCraftFormRel, ProductEffectCraftFormulaRel } from './data-contracts'
import request from './http-client'

class TechnologyAPI {
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name SaveFormRel
   * @summary 工艺关联表单
   * @request POST:/technology/saveFormRel
   */
  saveFormRel = (data: ProductEffectCraftFormRel, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/technology/saveFormRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name SaveFormRelByAttr
   * @summary 工艺属性关联表单
   * @request POST:/technology/saveFormRelByAttr
   */
  saveFormRelByAttr = (data: ProductEffectCraftFormRel[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/technology/saveFormRelByAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetFilterFormPage
   * @summary 获取没有被关联的表单
   * @request POST:/technology/getFilterFormPage
   */
  getFilterFormPage = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/technology/getFilterFormPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetCraftToFormRel
   * @summary 获取工艺下属性的关联的表单
   * @request POST:/technology/getCraftToFormRel
   */
  getCraftToFormRel = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/technology/getCraftToFormRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetCraftList
   * @summary 工艺列表展示
   * @request POST:/technology/getCraftList
   */
  getCraftList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/technology/getCraftList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetCraftAttr
   * @summary 获取工艺
   * @request POST:/technology/getCraftAttr
   */
  getCraftAttr = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/technology/getCraftAttr`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetAttrList
   * @summary 获取属性的分页查询和属性详情
   * @request POST:/technology/getAttrList
   */
  getAttrList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/technology/getAttrList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetAttrCate
   * @summary 获取属性分类
   * @request POST:/technology/getAttrCate
   */
  getAttrCate = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/technology/getAttrCate`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name FormulaRel
   * @summary 添加工艺关联公式
   * @request POST:/technology/formulaRel
   */
  formulaRel = (data: ProductEffectCraftFormulaRel, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/technology/formulaRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetCraftAttrList
   * @summary 获取工艺下的自定义列表的集
   * @request GET:/technology/getCraftAttrList
   */
  getCraftAttrList = (
    query: {
      /** 工艺的编码 */
      spuCode: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/technology/getCraftAttrList`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 工艺属性模块
   * @name GetCategory
   * @summary 获取工艺属性分类列表
   * @request GET:/technology/getCategory
   */
  getCategory = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/technology/getCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new TechnologyAPI()
