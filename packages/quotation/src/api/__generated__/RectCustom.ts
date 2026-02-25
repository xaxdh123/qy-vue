import type { AjaxResult, CustomBody } from './data-contracts'
import request from './http-client'

class RectCustomAPI {
  /**
   * No description
   *
   * @tags test-controller
   * @name RectCustom
   * @request POST:/rectCustom
   */
  rectCustom = (
    data: CustomBody,
    query?: {
      /** @default true */
      hor?: boolean
      /** @default true */
      ver?: boolean
      /** @default true */
      flip?: boolean
    },
    configs = {}
  ) =>
    request<AjaxResult, AjaxResult>({
      url: `/rectCustom`,
      method: 'POST',
      ...configs,
      params: query,
      data: data
    })
}

export default new RectCustomAPI()
