import type { JsonNode } from './data-contracts'
import request from './http-client'

class GlobalAPI {
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetStatus
   * @summary 获取生产状态
   * @request GET:/global/getStatus
   */
  getStatus = (
    query: {
      flowOrTask: string
    },
    configs = {}
  ) =>
    request<
      (
        | 'ARRANGE_NOT'
        | 'ARRANGE_ING'
        | 'ARRANGE_DONE'
        | 'BEGIN_FIRST'
        | 'FIRST_ING'
        | 'BEGIN_OTHER'
        | 'END_FIRST'
        | 'PART_DONE'
        | 'COMPLETE'
        | 'RE_ING'
        | 'RE_DONE'
        | 'RE_BEGIN_FIRST'
        | 'RE_FIRST_ING'
        | 'RE_BEGIN_OTHER'
        | 'RE_END_FIRST'
        | 'RE_PART_DONE'
        | 'RE_COMPLETE'
        | 'TASK_NOT'
        | 'TASK_WAIT'
        | 'TASK_ING'
        | 'TASK_PART'
        | 'TASK_DONE'
        | 'PAUSE'
        | 'ERROR'
      )[],
      any
    >({
      url: `/global/getStatus`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetConfig
   * @summary 获取下拉列表配置(1:类型，2：单位)
   * @request GET:/global/getConfig
   */
  getConfig = (
    query: {
      /** @format int32 */
      num: number
    },
    configs = {}
  ) =>
    request<JsonNode, any>({
      url: `/global/getConfig`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 全局配置模块
   * @name GetAllConfig
   * @summary 获取下拉列表配置(1:类型，2：单位)
   * @request GET:/global/getAllConfig
   */
  getAllConfig = (configs = {}) =>
    request<JsonNode, any>({
      url: `/global/getAllConfig`,
      method: 'GET',
      ...configs
    })
}

export default new GlobalAPI()
