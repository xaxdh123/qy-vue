import type { AjaxResult } from './data-contracts'
import request from './http-client'

class PriceLogRecordAPI {
  /**
   * No description
   *
   * @tags 操作日志模块
   * @name GetByEntityId
   * @summary 获取操作日志
   * @request GET:/priceLogRecord/getByEntityId
   */
  getByEntityId = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/priceLogRecord/getByEntityId`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new PriceLogRecordAPI()
