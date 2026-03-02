import type { AjaxResult, PricePublicFormModelCategory } from './data-contracts'
import request from './http-client'

class FormModeCategoryAPI {
  /**
   * No description
   *
   * @tags 表单模型分类模块
   * @name UpMoldCategory
   * @summary 修改模型分类
   * @request POST:/formModeCategory/upMoldCategory
   */
  upMoldCategory = (data: PricePublicFormModelCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formModeCategory/upMoldCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模型分类模块
   * @name SaveCategory
   * @summary 新增模型分类
   * @request POST:/formModeCategory/saveCategory
   */
  saveCategory = (data: PricePublicFormModelCategory, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formModeCategory/saveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模型分类模块
   * @name DelMoldCategory
   * @summary 删除模型分类
   * @request POST:/formModeCategory/delMoldCategory
   */
  delMoldCategory = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/formModeCategory/delMoldCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 表单模型分类模块
   * @name GetCategoryList
   * @summary 获取所有的模型分类
   * @request GET:/formModeCategory/getCategoryList
   */
  getCategoryList = (
    query?: {
      /** 模糊查询所有分类的名称 */
      conditions?: string
    },
    configs = {}
  ) =>
    request<PricePublicFormModelCategory, AjaxResult>({
      url: `/formModeCategory/getCategoryList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new FormModeCategoryAPI()
