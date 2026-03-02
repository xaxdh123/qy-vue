import type { AjaxResult, RecyclingExecuteDTO } from './data-contracts'
import request from './http-client'

class RecoveryAPI {
  /**
   * No description
   *
   * @tags 报价系统回收站
   * @name Restore
   * @summary 恢复数据
   * @request POST:/recovery/restore
   */
  restore = (data: RecyclingExecuteDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/recovery/restore`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 报价系统回收站
   * @name Delete
   * @summary 真删除数据
   * @request POST:/recovery/delete
   */
  delete = (data: RecyclingExecuteDTO, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/recovery/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new RecoveryAPI()
