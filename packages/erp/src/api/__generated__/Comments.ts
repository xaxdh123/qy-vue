import type { ErpProduceFlowCommentsVo, RObject, TextCard } from './data-contracts'
import request from './http-client'

class CommentsAPI {
  /**
   * No description
   *
   * @tags 大单评论模块
   * @name SaveComments
   * @request POST:/comments/saveComments
   */
  saveComments = (data: ErpProduceFlowCommentsVo, configs = {}) =>
    request<RObject, any>({
      url: `/comments/saveComments`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 大单评论模块
   * @name AllComments
   * @request POST:/comments/allComments
   */
  allComments = (data: TextCard, configs = {}) =>
    request<RObject, any>({
      url: `/comments/allComments`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 大单评论模块
   * @name GetFlowComments
   * @request GET:/comments/getFlowComments
   */
  getFlowComments = (
    query?: {
      /** @format int64 */
      flowId?: number
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/comments/getFlowComments`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new CommentsAPI()
