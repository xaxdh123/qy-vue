import type { AjaxResult, BookCategory } from './data-contracts'
import request from './http-client'

class BookCategoryAPI {
  /**
   * No description
   *
   * @tags 书籍分类
   * @name UpBookCategory
   * @summary 修改书籍分类名称
   * @request POST:/bookCategory/update
   */
  upBookCategory = (data: BookCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/bookCategory/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 书籍分类
   * @name SaveBookCategory
   * @summary 新增书籍分类
   * @request POST:/bookCategory/save
   */
  saveBookCategory = (data: BookCategory, configs = {}) =>
    request<AjaxResult, any>({
      url: `/bookCategory/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 书籍分类
   * @name DelBookCategory
   * @summary 删除书籍分类
   * @request POST:/bookCategory/delete
   */
  delBookCategory = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/bookCategory/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 书籍分类
   * @name GetCategoryList
   * @summary 获取所有的分类
   * @request GET:/bookCategory/list
   */
  getCategoryList = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/bookCategory/list`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new BookCategoryAPI()
