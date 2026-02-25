import type { AjaxResult, JsonNode } from './data-contracts'
import request from './http-client'

class GetUserListAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name GetUserList
   * @summary 获取权限系统用户列表(可查询字段：deptId,userId,phonenumber)
   * @request POST:/getUserList
   */
  getUserList = (data: Record<string, any>, configs = {}) =>
    request<JsonNode, AjaxResult>({
      url: `/getUserList`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new GetUserListAPI()
