import type { AjaxResult, R } from './data-contracts'
import request from './http-client'

class RectAPI {
  /**
   * No description
   *
   * @tags test-controller
   * @name Rect
   * @request POST:/rect
   */
  rect = (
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
      url: `/rect`,
      method: 'POST',
      ...configs,
      params: query,
      data: data
    })
}

export default new RectAPI()
