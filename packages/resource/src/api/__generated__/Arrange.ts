import type { AjaxResult, WorkRecordArrangeDTO, WorkRecordQueryDTO } from './data-contracts'
import request from './http-client'

class ArrangeAPI {
  /**
   * No description
   *
   * @tags 排班记录管理
   * @name UpdateArrange
   * @summary 更新排班记录
   * @request POST:/arrange/update
   */
  updateArrange = (data: WorkRecordArrangeDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/arrange/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 排班记录管理
   * @name SaveArrange
   * @summary 创建排班记录
   * @request POST:/arrange/save
   */
  saveArrange = (data: WorkRecordArrangeDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/arrange/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 排班记录管理
   * @name GetArrangePage
   * @summary 分页获取排班记录
   * @request POST:/arrange/page
   */
  getArrangePage = (data: WorkRecordQueryDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/arrange/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 排班记录管理
   * @name GetArrangeDetail
   * @summary 获取排班记录
   * @request POST:/arrange/detail
   */
  getArrangeDetail = (data: WorkRecordQueryDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/arrange/detail`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 排班记录管理
   * @name DeleteArrange
   * @summary 删除排班记录
   * @request POST:/arrange/delete
   */
  deleteArrange = (data: number[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/arrange/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new ArrangeAPI()
