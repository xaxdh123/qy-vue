import request from './http-client'

class GetRoutersAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name GetRouters
   * @summary 获取系统路由信息
   * @request GET:/getRouters
   */
  getRouters = (configs = {}) =>
    request<string, any>({
      url: `/getRouters`,
      method: 'GET',
      ...configs
    })
}

export default new GetRoutersAPI()
