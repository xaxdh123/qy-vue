import type { AjaxResult, IntermediateBoxConfig, PricePage } from './data-contracts'
import request from './http-client'

class BoxConfigAPI {
  /**
   * No description
   *
   * @tags 中间箱接口
   * @name UpdateBoxConfig
   * @summary 修改中间箱
   * @request POST:/boxConfig/updateBoxConfig
   */
  updateBoxConfig = (data: IntermediateBoxConfig, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/boxConfig/updateBoxConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 中间箱接口
   * @name SaveboxConfig
   * @summary 新增中间箱
   * @request POST:/boxConfig/saveBoxConfig
   */
  saveboxConfig = (data: IntermediateBoxConfig, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/boxConfig/saveBoxConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 中间箱接口
   * @name GetBoxList
   * @summary 获取中间箱列表
   * @request POST:/boxConfig/getBoxList
   */
  getBoxList = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/boxConfig/getBoxList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 中间箱接口
   * @name DelBatchBoxConfig
   * @summary 删除中间箱
   * @request POST:/boxConfig/delBatchBoxConfig
   */
  delBatchBoxConfig = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/boxConfig/delBatchBoxConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new BoxConfigAPI()
