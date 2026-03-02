import type {
  AjaxResult,
  JsonNode,
  OriginMaterialSpu,
  PriceFormVO,
  PricePage,
  ProductOriginMaterialSpuFormulaRel
} from './data-contracts'
import request from './http-client'

class MaterialAPI {
  /**
   * No description
   *
   * @tags 数据系统中材质接口
   * @name UpFormRel
   * @summary 修改材质的表单
   * @request POST:/material/upFormRel
   */
  upFormRel = (data: PriceFormVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/material/upFormRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 数据系统中材质接口
   * @name SyncMateDetails
   * @summary 同步材质属性
   * @request POST:/material/syncMaterialDetails
   */
  syncMateDetails = (data: string, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/material/syncMaterialDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 数据系统中材质接口
   * @name SetAttrFrom
   * @request POST:/material/setAttrFrom
   */
  setAttrFrom = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/material/setAttrFrom`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 数据系统中材质接口
   * @name SaveFormRel
   * @summary 添加材质关联表单
   * @request POST:/material/saveFormRel
   */
  saveFormRel = (data: PriceFormVO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/material/saveFormRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 数据系统中材质接口
   * @name SaveFormRelExcel
   * @summary 添加材质关联表单(excel)
   * @request POST:/material/saveFormRelExcel
   */
  saveFormRelExcel = (
    data: {
      /** @format binary */
      file?: File
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/material/saveFormRelExcel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 数据系统中材质接口
   * @name GetMaterialList
   * @summary 获取材质列表
   * @request POST:/material/getMaterialList
   */
  getMaterialList = (data: PricePage, configs = {}) =>
    request<OriginMaterialSpu, AjaxResult>({
      url: `/material/getMaterialList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 数据系统中材质接口
   * @name GetMatchCache
   * @summary 获取货品匹配缓存
   * @request POST:/material/getMatchCache
   */
  getMatchCache = (configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/material/getMatchCache`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 数据系统中材质接口
   * @name GetFormBySpuCode
   * @summary 获取材质表单
   * @request POST:/material/getFormBySpuCode
   */
  getFormBySpuCode = (data: PricePage, configs = {}) =>
    request<any, AjaxResult | OriginMaterialSpu>({
      url: `/material/getFormBySpuCode`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 数据系统中材质接口
   * @name FormulaRel
   * @summary 添加材质关联公式
   * @request POST:/material/formulaRel
   */
  formulaRel = (data: ProductOriginMaterialSpuFormulaRel[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/material/formulaRel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 数据系统中材质接口
   * @name GetMaterialCategory
   * @summary 获取材质的分类列表
   * @request GET:/material/getMaterialCategory
   */
  getMaterialCategory = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<JsonNode, AjaxResult>({
      url: `/material/getMaterialCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new MaterialAPI()
