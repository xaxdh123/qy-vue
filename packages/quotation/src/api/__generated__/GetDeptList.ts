import type { AjaxResult, BaseMap, JsonNode } from './data-contracts'
import request from './http-client'

class GetDeptListAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name GetDeptList
   * @summary 获取权限系统部门列表(可查询字段：deptName 部门名称)
   * @request POST:/getDeptList
   */
  getDeptList = (data?: BaseMap, configs = {}) =>
    request<JsonNode, AjaxResult>({
      url: `/getDeptList`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new GetDeptListAPI()
