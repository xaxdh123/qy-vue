import request from './http-client'

class GetBingLogDetailsAPI {
  /**
   * No description
   *
   * @tags 系统权限接口
   * @name GetBingLogDetails
   * @summary 获取日志详情
   * @request POST:/getBingLogDetails
   */
  getBingLogDetails = (data: Record<string, any>, configs = {}) =>
    request<string, any>({
      url: `/getBingLogDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new GetBingLogDetailsAPI()
