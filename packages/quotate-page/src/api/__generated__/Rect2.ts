import type { AjaxResult, R } from './data-contracts'
import request from './http-client'

class Rect2API {
  /**
   * No description
   *
   * @tags test-controller
   * @name Rect2
   * @request POST:/rect2
   */
  rect2 = (
    query: {
      /** @default true */
      hor?: boolean
      /** @default true */
      ver?: boolean
      /** @default true */
      flip?: boolean
      /** @format int32 */
      w: number
      /** @format int32 */
      h: number
    },
    data: R[],
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/rect2`,
      method: 'POST',
      ...configs,
      params: query,
      data: data
    })
}

export default new Rect2API()
