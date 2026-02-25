import type { ErpTOrderAudit, ErpTOrderAuditQo, RErpTOrderAudit, RObject } from './data-contracts'
import request from './http-client'

class TOrderAuditAPI {
  /**
   * No description
   *
   * @tags T单审核模块
   * @name AuditTOrder
   * @summary T单审核
   * @request PUT:/tOrderAudit/auditTOrder
   */
  auditTOrder = (data: ErpTOrderAudit, configs = {}) =>
    request<RObject, any>({
      url: `/tOrderAudit/auditTOrder`,
      method: 'PUT',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags T单审核模块
   * @name TOrderSettle
   * @summary T单结算
   * @request POST:/tOrderAudit/tOrderSettle
   */
  tOrderSettle = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/tOrderAudit/tOrderSettle`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags T单审核模块
   * @name GetTOrderAuditPage
   * @summary 分页查询T单审核记录
   * @request POST:/tOrderAudit/getTOrderAuditPage
   */
  getTOrderAuditPage = (data: ErpTOrderAuditQo, configs = {}) =>
    request<RObject, any>({
      url: `/tOrderAudit/getTOrderAuditPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags T单审核模块
   * @name GetTOrderAuditById
   * @summary 根据ID获取T单审核记录详情
   * @request POST:/tOrderAudit/getTOrderAuditById
   */
  getTOrderAuditById = (data: ErpTOrderAudit, configs = {}) =>
    request<RErpTOrderAudit, any>({
      url: `/tOrderAudit/getTOrderAuditById`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags T单审核模块
   * @name AddTOrderAudit
   * @summary 新增T单审核记录
   * @request POST:/tOrderAudit/addTOrderAudit
   */
  addTOrderAudit = (data: ErpTOrderAudit, configs = {}) =>
    request<RObject, any>({
      url: `/tOrderAudit/addTOrderAudit`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags T单审核模块
   * @name GetAllTOrderAudit
   * @summary 查询所有T单审核记录
   * @request GET:/tOrderAudit/getAllTOrderAudit
   */
  getAllTOrderAudit = (configs = {}) =>
    request<ErpTOrderAudit[], any>({
      url: `/tOrderAudit/getAllTOrderAudit`,
      method: 'GET',
      ...configs
    })
}

export default new TOrderAuditAPI()
