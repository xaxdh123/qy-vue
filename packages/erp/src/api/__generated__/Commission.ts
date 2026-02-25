import type { BasePage, ErpDesignPlanDTO, RObject } from './data-contracts'
import request from './http-client'

class CommissionAPI {
  /**
   * No description
   *
   * @tags 设计提成计划管理
   * @name UpdateDesignPlan
   * @summary 修改设计提成计划
   * @request POST:/commission/update
   */
  updateDesignPlan = (data: ErpDesignPlanDTO, configs = {}) =>
    request<RObject, any>({
      url: `/commission/update`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计提成计划管理
   * @name SaveDesignPlan
   * @summary 新增设计提成计划
   * @request POST:/commission/save
   */
  saveDesignPlan = (data: ErpDesignPlanDTO, configs = {}) =>
    request<RObject, any>({
      url: `/commission/save`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计提成计划管理
   * @name GetPlanPage
   * @summary 分页查询设计提成计划
   * @request POST:/commission/page
   */
  getPlanPage = (data: BasePage, configs = {}) =>
    request<RObject, any>({
      url: `/commission/page`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计提成计划管理
   * @name DeleteDesignPlan
   * @summary 删除设计提成计划
   * @request POST:/commission/delete
   */
  deleteDesignPlan = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/commission/delete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 设计提成计划管理
   * @name GetPlan
   * @summary 根据ID查询设计提成计划
   * @request GET:/commission/detail
   */
  getPlan = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/commission/detail`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new CommissionAPI()
