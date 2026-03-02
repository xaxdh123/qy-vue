import type { EnumVO } from './data-contracts'
import request from './http-client'

class EnumAPI {
  /**
   * No description
   *
   * @tags 枚举类
   * @name GetEnumValues
   * @summary 获取枚举
   * @request GET:/enum
   */
  getEnumValues = (
    query: {
      name: string
    },
    configs = {}
  ) =>
    request<EnumVO[], any>({
      url: `/enum`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new EnumAPI()
