import type { BasePage, ErpDesignStrategyLimit, RObject } from './data-contracts'
import request from './http-client'

class StrategyAPI {
  /**
   * No description
   *
   * @tags 设计分配策略限制条件
   * @name UpdateErpDesignStrategyLimit
   * @summary 更新策略限制条件
   * @request POST:/strategy/limit/update
   */
  updateErpDesignStrategyLimit = (data: ErpDesignStrategyLimit, configs = {}) =>
    request<RObject, any>({
      url: `/strategy/limit/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计分配策略限制条件
   * @name SaveErpDesignStrategyLimit
   * @summary 新增策略限制条件
   * @request POST:/strategy/limit/save
   */
  saveErpDesignStrategyLimit = (data: ErpDesignStrategyLimit, configs = {}) =>
    request<RObject, any>({
      url: `/strategy/limit/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计分配策略限制条件
   * @name GetErpDesignStrategyLimitList
   * @summary 获取策略限制条件分页
   * @request POST:/strategy/limit/page
   */
  getErpDesignStrategyLimitList = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/strategy/limit/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计分配策略限制条件
   * @name DelErpDesignStrategyLimit
   * @summary 删除策略限制条件
   * @request POST:/strategy/limit/delete
   */
  delErpDesignStrategyLimit = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/strategy/limit/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计分配策略限制条件
   * @name GetErpDesignStrategyLimitDetail
   * @summary 策略限制条件详情
   * @request GET:/strategy/limit/detail
   */
  getErpDesignStrategyLimitDetail = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/strategy/limit/detail`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new StrategyAPI()
