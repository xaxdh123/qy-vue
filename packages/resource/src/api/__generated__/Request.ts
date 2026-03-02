import type { JsonNode } from './data-contracts'
import request from './http-client'

class RequestAPI {
  /**
   * No description
   *
   * @tags request-controller
   * @name Upload
   * @summary 上传图片
   * @request POST:/request/upload
   */
  upload = (
    query: {
      multipartFiles: File[]
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/upload`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name Logout
   * @request POST:/request/logout
   */
  logout = (configs = {}) =>
    request<string, any>({
      url: `/request/logout`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetUserList
   * @summary 获取权限系统用户列表(可查询字段：deptId,userId,phonenumber)
   * @request POST:/request/getUserList
   */
  getUserList = (data: Record<string, any>, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getUserList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetUserByIds
   * @request POST:/request/getUserByIds
   */
  getUserByIds = (data: number[], configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getUserByIds`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetRouters
   * @request GET:/request/getRouters
   */
  getRouters = (configs = {}) =>
    request<string, any>({
      url: `/request/getRouters`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetRoleUser
   * @summary 查询已分配用户角色列表
   * @request GET:/request/getRoleUser
   */
  getRoleUser = (
    query: {
      /** @format int64 */
      roleId: number
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/request/getRoleUser`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetInfo
   * @request GET:/request/getInfo
   */
  getInfo = (configs = {}) =>
    request<string, any>({
      url: `/request/getInfo`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags request-controller
   * @name GetDeptList
   * @summary 获取权限系统部门列表(可查询字段：deptName 部门名称)
   * @request GET:/request/getDeptList
   */
  getDeptList = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDeptList`,
      method: 'GET',
      ...configs
    })
}

export default new RequestAPI()
