import type { AjaxResult, PageDTO, WorkRecordMArrange } from './data-contracts'
import request from './http-client'

class MArrangeAPI {
  /**
   * No description
   *
   * @tags 排班模板
   * @name UpdateMArrange
   * @summary 更新排班模板
   * @request POST:/mArrange/update
   */
  updateMArrange = (data: WorkRecordMArrange, configs = {}) =>
    request<AjaxResult, any>({
      url: `/mArrange/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 排班模板
   * @name SaveMArrange
   * @summary 创建排班模板
   * @request POST:/mArrange/save
   */
  saveMArrange = (data: WorkRecordMArrange, configs = {}) =>
    request<AjaxResult, any>({
      url: `/mArrange/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 排班模板
   * @name GetMArrangePage
   * @summary 分页获取排班模板
   * @request POST:/mArrange/page
   */
  getMArrangePage = (data: PageDTO, configs = {}) =>
    request<AjaxResult, any>({
      url: `/mArrange/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 排班模板
   * @name DeleteMArrange
   * @summary 删除排班模板
   * @request POST:/mArrange/delete
   */
  deleteMArrange = (data: number[], configs = {}) =>
    request<AjaxResult, any>({
      url: `/mArrange/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 排班模板
   * @name GetMArrangeDetail
   * @summary 获取排班模板
   * @request GET:/mArrange/{id}
   */
  getMArrangeDetail = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/mArrange/${id}`,
      method: 'GET',
      ...configs
    })
}

export default new MArrangeAPI()
