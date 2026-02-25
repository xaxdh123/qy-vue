import type { AjaxResult } from './data-contracts'
import request from './http-client'

class Rect1API {
  /**
   * No description
   *
   * @tags test-controller
   * @name Rect1
   * @request GET:/rect1
   */
  rect1 = (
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
      /** @format int32 */
      w1: number
      /** @format int32 */
      h1: number
    },
    configs = {}
  ) =>
    request<string, AjaxResult>({
      url: `/rect1`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new Rect1API()
