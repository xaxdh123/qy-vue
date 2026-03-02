import type { AjaxResult, PageDTO } from './data-contracts'
import request from './http-client'

class BorrowRecordAPI {
  /**
   * No description
   *
   * @tags 书籍借阅记录
   * @name GetRecordPage
   * @summary 分页查询借阅记录
   * @request POST:/borrowRecord/page
   */
  getRecordPage = (data: PageDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/borrowRecord/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 书籍借阅记录
   * @name DelRecord
   * @summary 批量删除借阅记录
   * @request POST:/borrowRecord/delete
   */
  delRecord = (data: number[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/borrowRecord/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 书籍借阅记录
   * @name GetUserList
   * @summary 获取用户名单
   * @request GET:/borrowRecord/getUserList
   */
  getUserList = (
    query?: {
      conditions?: string
    },
    configs = {}
  ) =>
    request<Record<string, string>, any>({
      url: `/borrowRecord/getUserList`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new BorrowRecordAPI()
