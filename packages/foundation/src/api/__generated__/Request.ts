import type { AjaxResult, BaseMap, BasePage, JsonNode } from './data-contracts'
import request from './http-client'

class RequestAPI {
  /**
   * No description
   *
   * @tags 三方请求模块
   * @name Upload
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
   * @tags 三方请求模块
   * @name Logout
   * @request POST:/request/logout
   */
  logout = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/logout`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 三方请求模块
   * @name GetUserList
   * @summary 获取权限系统用户列表(可查询字段：deptId,userId,phonenumber)
   * @request POST:/request/getUserList
   */
  getUserList = (data?: BaseMap, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getUserList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 三方请求模块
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
   * @tags 三方请求模块
   * @name GetUserById
   * @request POST:/request/getUserById
   */
  getUserById = (data: BasePage, configs = {}) =>
    request<AjaxResult, any>({
      url: `/request/getUserById`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 三方请求模块
   * @name GetDeptList
   * @summary 获取权限系统部门列表(可查询字段：deptName 部门名称)
   * @request POST:/request/getDeptList
   */
  getDeptList = (data?: BaseMap, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getDeptList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 三方请求模块
   * @name GetBingLogDetails
   * @request POST:/request/getBingLogDetails
   */
  getBingLogDetails = (data: JsonNode, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getBingLogDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 三方请求模块
   * @name GetBinLog
   * @request POST:/request/getBinLog
   */
  getBinLog = (data: BasePage, configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getBinLog`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 三方请求模块
   * @name GetRouters
   * @request GET:/request/getRouters
   */
  getRouters = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getRouters`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 三方请求模块
   * @name GetRealFileServer
   * @summary 获取真实文件服务器IP
   * @request GET:/request/getRealFileServer
   */
  getRealFileServer = (configs = {}) =>
    request<AjaxResult, any>({
      url: `/request/getRealFileServer`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 三方请求模块
   * @name GetInfo
   * @request GET:/request/getInfo
   */
  getInfo = (configs = {}) =>
    request<JsonNode, any>({
      url: `/request/getInfo`,
      method: 'GET',
      ...configs
    })
}

export default new RequestAPI()
