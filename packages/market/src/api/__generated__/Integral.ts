import type { IntegralConsumeDTO, IntegralProduceDTO, RObject } from './data-contracts'
import request from './http-client'

class IntegralAPI {
  /**
   * No description
   *
   * @tags 账户积分、规则、交易记录
   * @name UpdateProduce
   * @summary 编辑积分获取规则
   * @request POST:/integral/produce/update
   */
  updateProduce = (data: IntegralProduceDTO, configs = {}) =>
    request<RObject, any>({
      url: `/integral/produce/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 账户积分、规则、交易记录
   * @name UpdateConsume
   * @summary 编辑积分消费规则
   * @request POST:/integral/consume/update
   */
  updateConsume = (data: IntegralConsumeDTO, configs = {}) =>
    request<RObject, any>({
      url: `/integral/consume/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 账户积分、规则、交易记录
   * @name GetProduceList
   * @summary 积分获取规则列表
   * @request GET:/integral/produce/list
   */
  getProduceList = (configs = {}) =>
    request<RObject, any>({
      url: `/integral/produce/list`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 账户积分、规则、交易记录
   * @name GetConsumeRule
   * @summary 积分消费规则列表
   * @request GET:/integral/consume
   */
  getConsumeRule = (configs = {}) =>
    request<RObject, any>({
      url: `/integral/consume`,
      method: 'GET',
      ...configs
    })
}

export default new IntegralAPI()
