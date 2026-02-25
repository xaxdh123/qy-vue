import type { AjaxResult, PriceFormCategory } from './data-contracts'
import request from './http-client'

class PriceFormCategoryAPI {
  /**
   * No description
   *
   * @tags 表单分类模块
   * @name UpFormCategory
   * @summary 修改分类名称
   * @request POST:/priceFormCategory/upFormCategory
   */
  upFormCategory = (data: PriceFormCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceFormCategory/upFormCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单分类模块
   * @name SaveFormCategory
   * @summary 新增表单分类
   * @request POST:/priceFormCategory/saveFormCategory
   */
  saveFormCategory = (data: PriceFormCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceFormCategory/saveFormCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单分类模块
   * @name DelFormCategory
   * @summary 删除分类
   * @request POST:/priceFormCategory/delFormCategory
   */
  delFormCategory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceFormCategory/delFormCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单分类模块
   * @name FormCategoryList
   * @summary 查询所有表单分类
   * @request GET:/priceFormCategory/formCategoryList
   */
  formCategoryList = (
    query?: {
      /** 模糊查询表单分类的名称或者是编码 */
      conditions?: string
    },
    configs = {}
  ) =>
    request<PriceFormCategory, AjaxResult>({
      url: `/priceFormCategory/formCategoryList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new PriceFormCategoryAPI()
