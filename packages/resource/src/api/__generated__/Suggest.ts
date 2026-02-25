import type { PageDTO, RObject, SuggestRecordDTO } from './data-contracts'
import request from './http-client'

class SuggestAPI {
  /**
   * No description
   *
   * @tags 建议记录管理
   * @name UpdateSuggestRecord
   * @summary 更新建议记录
   * @request POST:/suggest
   */
  updateSuggestRecord = (data: SuggestRecordDTO, configs = {}) =>
    request<RObject, any>({
      url: `/suggest`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 建议记录管理
   * @name CreateSuggestRecord
   * @summary 创建建议记录
   * @request POST:/suggest/save
   */
  createSuggestRecord = (data: SuggestRecordDTO, configs = {}) =>
    request<RObject, any>({
      url: `/suggest/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * @description 分页查询建议记录列表
   *
   * @tags 建议记录管理
   * @name GetSuggestRecordsByPage
   * @summary 分页查询建议记录
   * @request POST:/suggest/page
   */
  getSuggestRecordsByPage = (data: PageDTO, configs = {}) =>
    request<RObject, any>({
      url: `/suggest/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * @description 根据ID删除建议记录及其关联的附件
   *
   * @tags 建议记录管理
   * @name DeleteSuggestRecord
   * @summary 删除建议记录
   * @request POST:/suggest/delete
   */
  deleteSuggestRecord = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/suggest/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 建议记录管理
   * @name GetSuggestRecordDetail
   * @summary 获取建议记录详情
   * @request GET:/suggest/detail
   */
  getSuggestRecordDetail = (
    query: {
      /** @format int64 */
      suggestId: number
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/suggest/detail`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new SuggestAPI()
