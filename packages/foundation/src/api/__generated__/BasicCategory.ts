import type { AjaxResult, BasePage, ProductBasicAttributeCategory } from './data-contracts'
import request from './http-client'

class BasicCategoryAPI {
  /**
   * No description
   *
   * @tags 基础属性分类模块
   * @name UpdateCategory
   * @summary 修改属性分类
   * @request POST:/basicCategory/updateCategory
   */
  updateCategory = (data: ProductBasicAttributeCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicCategory/updateCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性分类模块
   * @name SaveCategory
   * @summary 新增属性分类
   * @request POST:/basicCategory/saveCategory
   */
  saveCategory = (data: ProductBasicAttributeCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicCategory/saveCategory`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性分类模块
   * @name GetCategoryList
   * @summary 属性分类列表展示
   * @request POST:/basicCategory/getCategoryList
   */
  getCategoryList = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/basicCategory/getCategoryList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 基础属性分类模块
   * @name GetChildCategory
   * @summary 获取分类及其下面子分类
   * @request GET:/basicCategory/getChildCategory
   */
  getChildCategory = (
    query: {
      conditions: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/basicCategory/getChildCategory`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new BasicCategoryAPI()
