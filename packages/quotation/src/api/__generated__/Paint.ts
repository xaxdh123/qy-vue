import type { AjaxResult, Result } from './data-contracts'
import request from './http-client'

class PaintAPI {
  /**
   * No description
   *
   * @tags test-controller
   * @name Paint
   * @request POST:/paint
   */
  paint = (data: Result, configs = {}) =>
    request<string[], AjaxResult>({
      url: `/paint`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new PaintAPI()
