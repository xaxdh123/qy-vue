import type { AjaxResult, Result } from './data-contracts'
import request from './http-client'

class PaperPaintAPI {
  /**
   * No description
   *
   * @tags test-controller
   * @name PaperPaint
   * @request POST:/paperPaint
   */
  paperPaint = (data: Result, configs = {}) =>
    request<string[], AjaxResult>({
      url: `/paperPaint`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new PaperPaintAPI()
