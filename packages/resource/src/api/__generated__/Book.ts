import type { AjaxResult, BookBorrowDTO, BookRepoDTO, PageDTO } from './data-contracts'
import request from './http-client'

class BookAPI {
  /**
   * No description
   *
   * @tags 书籍信息
   * @name UpBook
   * @summary 修改书籍
   * @request POST:/book/update
   */
  upBook = (data: BookRepoDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/book/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 书籍信息
   * @name SaveVariable
   * @summary 新增书籍
   * @request POST:/book/save
   */
  saveVariable = (data: BookRepoDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/book/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 书籍信息
   * @name GetBookPage
   * @summary 分页查询书籍
   * @request POST:/book/page
   */
  getBookPage = (data: PageDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/book/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 书籍信息
   * @name DelBook
   * @summary 批量删除书籍
   * @request POST:/book/delete
   */
  delBook = (data: string[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/book/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 书籍信息
   * @name BorrowBook
   * @summary 借书
   * @request POST:/book/borrow
   */
  borrowBook = (data: BookBorrowDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/book/borrow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 书籍信息
   * @name ReturnBook
   * @summary 还书
   * @request GET:/book/return
   */
  returnBook = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/book/return`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 书籍信息
   * @name IdentifyBook
   * @summary 识别书名
   * @request GET:/book/identify
   */
  identifyBook = (
    query?: {
      name?: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/book/identify`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 书籍信息
   * @name GetBookDetails
   * @summary 查询书籍详细信息
   * @request GET:/book/details
   */
  getBookDetails = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, any>({
      url: `/book/details`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new BookAPI()
