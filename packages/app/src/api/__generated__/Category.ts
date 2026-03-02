import type { BaseCategoryEntity, RObject } from './data-contracts'
import request from './http-client'

class CategoryAPI {
  /**
   * No description
   *
   * @tags 品类配置通用接口
   * @name UpdateCategory
   * @request POST:/category/{categoryType}/update
   */
  updateCategory = (categoryType, data: BaseCategoryEntity, configs = {}) =>
    request<RObject, any>({
      url: `/category/${categoryType}/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 品类配置通用接口
   * @name SaveCategory
   * @request POST:/category/{categoryType}/save
   */
  saveCategory = (categoryType, data: BaseCategoryEntity, configs = {}) =>
    request<RObject, any>({
      url: `/category/${categoryType}/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 品类配置通用接口
   * @name DeleteCategory
   * @request POST:/category/{categoryType}/delete
   */
  deleteCategory = (categoryType, data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/category/${categoryType}/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 品类配置通用接口
   * @name GetCategoryList
   * @request GET:/category/{categoryType}/list
   */
  getCategoryList = (
    categoryType,
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/category/${categoryType}/list`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new CategoryAPI()
