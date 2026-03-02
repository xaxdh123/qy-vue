import type {
  AfterSaleRoot,
  ErpAfterSaleOrderRelation,
  ErpAfterSaleOrderRelationDto,
  ErpAfterSaleOrderRelationQo,
  ErpRefundCashbackQo,
  RObject
} from './data-contracts'
import request from './http-client'

class RelationAPI {
  /**
   * No description
   *
   * @tags 售后关联单
   * @name UpdateRelation
   * @summary 更新售后关联单
   * @request POST:/relation/updateRelation
   */
  updateRelation = (data: ErpAfterSaleOrderRelation, configs = {}) =>
    request<RObject, any>({
      url: `/relation/updateRelation`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name SetRelationResponsible
   * @summary 设置售后关联单责任人
   * @request POST:/relation/setRelationResponsible
   */
  setRelationResponsible = (data: ErpAfterSaleOrderRelation, configs = {}) =>
    request<RObject, any>({
      url: `/relation/setRelationResponsible`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name ImportData
   * @summary 导入出售后关联单
   * @request POST:/relation/import
   */
  importData = (
    data: {
      /** @format binary */
      file?: File
    },
    configs = {}
  ) =>
    request<void, any>({
      url: `/relation/import`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name GetRelationPage
   * @summary 获取售后关联单列表
   * @request POST:/relation/getRelationPage
   */
  getRelationPage = (data: ErpAfterSaleOrderRelationQo, configs = {}) =>
    request<RObject, any>({
      url: `/relation/getRelationPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name GetRelationDetails
   * @summary 获取售后关联单详情
   * @request POST:/relation/getRelationDetails
   */
  getRelationDetails = (data: ErpAfterSaleOrderRelation, configs = {}) =>
    request<RObject, any>({
      url: `/relation/getRelationDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name GetErpRefundCashback
   * @summary 返现单列表
   * @request POST:/relation/getErpRefundCashback
   */
  getErpRefundCashback = (data: ErpRefundCashbackQo, configs = {}) =>
    request<RObject, any>({
      url: `/relation/getErpRefundCashback`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name GetCustomProp
   * @summary getCustomProp
   * @request POST:/relation/getCustomProp
   */
  getCustomProp = (data: Record<string, string[]>, configs = {}) =>
    request<RObject, any>({
      url: `/relation/getCustomProp`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name DeleteRelation
   * @summary 删除售后关联单
   * @request POST:/relation/deleteRelation
   */
  deleteRelation = (data: ErpAfterSaleOrderRelation, configs = {}) =>
    request<RObject, any>({
      url: `/relation/deleteRelation`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name CreateDsAfterSale
   * @summary createDsAfterSale
   * @request POST:/relation/createDsAfterSale
   */
  createDsAfterSale = (data: AfterSaleRoot, configs = {}) =>
    request<RObject, any>({
      url: `/relation/createDsAfterSale`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name BatchSettleCashback
   * @summary 批量结算返现单
   * @request POST:/relation/batchSettleCashback
   */
  batchSettleCashback = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/relation/batchSettleCashback`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name BatchCloseCashback
   * @summary 批量关闭返现单
   * @request POST:/relation/batchCloseCashback
   */
  batchCloseCashback = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/relation/batchCloseCashback`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name BatchAuditCashback
   * @summary 批量审核返现单
   * @request POST:/relation/batchAuditCashback
   */
  batchAuditCashback = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/relation/batchAuditCashback`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name AuditRelation
   * @summary 审核售后关联单
   * @request POST:/relation/auditRelation
   */
  auditRelation = (data: ErpAfterSaleOrderRelation, configs = {}) =>
    request<RObject, any>({
      url: `/relation/auditRelation`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name AddRelation
   * @summary 添加售后关联单
   * @request POST:/relation/addRelation
   */
  addRelation = (data: ErpAfterSaleOrderRelationDto, configs = {}) =>
    request<RObject, any>({
      url: `/relation/addRelation`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name GetRelationById
   * @summary 根据售后单获取(售后单id)
   * @request GET:/relation/getRelationById
   */
  getRelationById = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/relation/getRelationById`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name GetRelationByCode
   * @summary 根据售后单获取(售后单号)
   * @request GET:/relation/getRelationByCode
   */
  getRelationByCode = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/relation/getRelationByCode`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name GetDsAfterSale
   * @summary getDsAfterSale
   * @request GET:/relation/getDsAfterSale
   */
  getDsAfterSale = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/relation/getDsAfterSale`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name ExportTemplate
   * @summary 导出售后关联单模板
   * @request GET:/relation/exportTemplate
   */
  exportTemplate = (configs = {}) =>
    request<RObject, any>({
      url: `/relation/exportTemplate`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 售后关联单
   * @name CreateAfterSaleOrderCode
   * @summary createAfterSaleOrderCode
   * @request GET:/relation/createAfterSaleOrderCode
   */
  createAfterSaleOrderCode = (configs = {}) =>
    request<RObject, any>({
      url: `/relation/createAfterSaleOrderCode`,
      method: 'GET',
      ...configs
    })
}

export default new RelationAPI()
