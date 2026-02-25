import type { AjaxResult, JsonNode } from './data-contracts'
import request from './http-client'

class UploadAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name Upload
   * @request POST:/upload
   */
  upload = (
    query: {
      multipartFiles: File[]
    },
    configs = {}
  ) =>
    request<JsonNode, AjaxResult>({
      url: `/upload`,
      method: 'POST',
      ...configs,
      params: query
    })
}

export default new UploadAPI()
