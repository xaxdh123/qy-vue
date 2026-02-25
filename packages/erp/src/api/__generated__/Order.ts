import type {
  ErpSellingRebateOrder,
  ErpSellingRebateOrderQo,
  ErpSellingRefundOrderQo,
  ErpSystemOrder,
  ErpSystemOrderExamine,
  ErpSystemOrderExamineQo,
  ErpSystemOrderProd,
  ErpSystemOrderProdMatch,
  ErpSystemOrderQo,
  JsonNode,
  MarkIncDTO,
  Oid,
  RErpProduceCount,
  RErpSystemOrderProdMatch,
  RErpSystemOrderVo,
  RListString,
  RObject,
  RPageErpProduceFlowVo,
  RPageErpSellingRebateOrder,
  RPageErpSellingRefundOrder,
  RPageErpSystemOrderVo
} from './data-contracts'
import request from './http-client'

class OrderAPI {
  /**
   * No description
   *
   * @tags 订单模块
   * @name UpdateRebateOrder
   * @summary 修改点三网销T订单
   * @request POST:/order/updateRebateOrder
   */
  updateRebateOrder = (data: ErpSellingRebateOrder[], configs = {}) =>
    request<RObject, any>({
      url: `/order/updateRebateOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name UpdateRebateAmount
   * @summary 修改T单实际成本
   * @request POST:/order/updateRebateAmount
   */
  updateRebateAmount = (data: ErpSellingRebateOrder, configs = {}) =>
    request<RObject, any>({
      url: `/order/updateRebateAmount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name UpdateProdQuote
   * @summary 成本报价金额(customProdQuote)
   * @request POST:/order/updateProdQuote
   */
  updateProdQuote = (data: ErpSystemOrderProd, configs = {}) =>
    request<RObject, any>({
      url: `/order/updateProdQuote`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name UpdateProdByMatch
   * @summary 修改部件成本根据matchid
   * @request POST:/order/updateProdByMatch
   */
  updateProdByMatch = (data: ErpSystemOrderProdMatch, configs = {}) =>
    request<RObject, any>({
      url: `/order/updateProdByMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name UpdateProdAmount
   * @summary 修改部件成本报价
   * @request POST:/order/updateProdAmount
   */
  updateProdAmount = (data: ErpSystemOrderProd, configs = {}) =>
    request<RObject, any>({
      url: `/order/updateProdAmount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name UpdatePayedAmount
   * @summary 修改部件电商报价(custom_payed_amount)
   * @request POST:/order/updatePayedAmount
   */
  updatePayedAmount = (data: ErpSystemOrderProd, configs = {}) =>
    request<RObject, any>({
      url: `/order/updatePayedAmount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name UpdateErpExamine
   * @summary updateErpExamine
   * @request POST:/order/updateErpExamine
   */
  updateErpExamine = (data: ErpSystemOrderExamine, configs = {}) =>
    request<RObject, any>({
      url: `/order/updateErpExamine`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name UpdateCustomAmount
   * @summary 成本报价金额(custom_cost_amount)
   * @request POST:/order/updateCustomAmount
   */
  updateCustomAmount = (data: ErpSystemOrderProd, configs = {}) =>
    request<RObject, any>({
      url: `/order/updateCustomAmount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name UpdateCostAmount
   * @summary 修改部件实际成本金额(actual_cost_amount)
   * @request POST:/order/updateCostAmount
   */
  updateCostAmount = (data: ErpSystemOrderProd, configs = {}) =>
    request<RObject, any>({
      url: `/order/updateCostAmount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name SyncOrderMarkAndStatus
   * @summary 同步订单mark
   * @request POST:/order/syncOrderMarkAndStatus
   */
  syncOrderMarkAndStatus = (data: ErpSystemOrderQo, configs = {}) =>
    request<RObject, any>({
      url: `/order/syncOrderMarkAndStatus`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name SyncBoxOrder
   * @summary 同步点三订单
   * @request POST:/order/syncBoxOrder
   */
  syncBoxOrder = (
    query?: {
      orderId?: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/order/syncBoxOrder`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name SaveRefundOrder
   * @summary 接收点三网销返现订单
   * @request POST:/order/saveRefundOrder
   */
  saveRefundOrder = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/order/saveRefundOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name SaveRebateOrder
   * @summary 接收点三网销T订单
   * @request POST:/order/saveRebateOrder
   */
  saveRebateOrder = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/order/saveRebateOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name SaveMatchByD3
   * @summary 接收点三订单
   * @request POST:/order/saveMatchByD3
   */
  saveMatchByD3 = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/order/saveMatchByD3`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name SaveErpExamine
   * @summary saveErpExamine
   * @request POST:/order/saveErpExamine
   */
  saveErpExamine = (data: ErpSystemOrderExamine, configs = {}) =>
    request<RObject, any>({
      url: `/order/saveErpExamine`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name RefundSettle
   * @summary 结算，accountId 放 num,price 放commission
   * @request POST:/order/refundSettle
   */
  refundSettle = (data: MarkIncDTO, configs = {}) =>
    request<RObject, any>({
      url: `/order/refundSettle`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name RefundCancel
   * @summary 取消返现单
   * @request POST:/order/refundCancel
   */
  refundCancel = (data: MarkIncDTO, configs = {}) =>
    request<RObject, any>({
      url: `/order/refundCancel`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name RefundAudit
   * @summary 返现单审核
   * @request POST:/order/refundAudit
   */
  refundAudit = (data: Oid[], configs = {}) =>
    request<RObject, any>({
      url: `/order/refundAudit`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name RefundAuditBack
   * @summary 返现单驳回审核，num 放 reasonId
   * @request POST:/order/refundAuditBack
   */
  refundAuditBack = (data: MarkIncDTO, configs = {}) =>
    request<RObject, any>({
      url: `/order/refundAuditBack`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name RecalculateCostAmount
   * @summary 重新计算实际成本金额
   * @request POST:/order/recalculateCostAmount
   */
  recalculateCostAmount = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/order/recalculateCostAmount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name RebateOrderShift
   * @summary T单转返现单
   * @request POST:/order/rebateOrderShift
   */
  rebateOrderShift = (data: number[], configs = {}) =>
    request<JsonNode, any>({
      url: `/order/rebateOrderShift`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name RebateAudit
   * @summary T单审核
   * @request POST:/order/rebateAudit
   */
  rebateAudit = (data: Oid[], configs = {}) =>
    request<RObject, any>({
      url: `/order/rebateAudit`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name QuoteMatchByProd
   * @summary 根据部件匹配报价
   * @request POST:/order/quoteMatchByProd
   */
  quoteMatchByProd = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/order/quoteMatchByProd`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name QuoteMatchByDate
   * @summary quoteMatchByDate
   * @request POST:/order/quoteMatchByDate
   */
  quoteMatchByDate = (data: ErpSystemOrderQo, configs = {}) =>
    request<RObject, any>({
      url: `/order/quoteMatchByDate`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name QuoteCostAmount
   * @summary 计算T单实际成本
   * @request POST:/order/quoteCostAmount
   */
  quoteCostAmount = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/order/quoteCostAmount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name OrderRefundCheck
   * @summary 订单是否已有返现单
   * @request POST:/order/orderRefundCheck
   */
  orderRefundCheck = (data: string[], configs = {}) =>
    request<RListString, any>({
      url: `/order/orderRefundCheck`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name MarkInc
   * @summary 标T
   * @request POST:/order/markInc
   */
  markInc = (data: MarkIncDTO, configs = {}) =>
    request<RObject, any>({
      url: `/order/markInc`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name ImportRefund
   * @summary 导入返现单,num :售后原因：keyword:备注
   * @request POST:/order/importRefund
   */
  importRefund = (data: MarkIncDTO, configs = {}) =>
    request<RObject, any>({
      url: `/order/importRefund`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetThirdAfterOrder
   * @summary 获取售后单列表
   * @request POST:/order/getThirdAfterOrder
   */
  getThirdAfterOrder = (
    query: {
      orderNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/order/getThirdAfterOrder`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetRefundOrder
   * @summary 点三网销返现单列表
   * @request POST:/order/getRefundOrder
   */
  getRefundOrder = (data: ErpSellingRefundOrderQo, configs = {}) =>
    request<RPageErpSellingRefundOrder, any>({
      url: `/order/getRefundOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetRebateOrder
   * @summary 点三网销T单列表
   * @request POST:/order/getRebateOrder
   */
  getRebateOrder = (data: ErpSellingRebateOrderQo, configs = {}) =>
    request<RPageErpSellingRebateOrder, any>({
      url: `/order/getRebateOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetOtherQuoteList
   * @summary 获取其他报价列表
   * @request POST:/order/getOtherQuoteList
   */
  getOtherQuoteList = (data: ErpSystemOrderProd, configs = {}) =>
    request<RObject, any>({
      url: `/order/getOtherQuoteList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetOrderSave
   * @summary 接收点三订单
   * @request POST:/order/getOrderSave
   */
  getOrderSave = (data: ErpSystemOrder, configs = {}) =>
    request<RObject, any>({
      url: `/order/getOrderSave`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetOrderList
   * @summary 获取点三订单列表
   * @request POST:/order/getOrderList
   */
  getOrderList = (data: ErpSystemOrderQo, configs = {}) =>
    request<RPageErpSystemOrderVo, any>({
      url: `/order/getOrderList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetOrderDetails
   * @summary 获取点三订单详情
   * @request POST:/order/getOrderDetails
   */
  getOrderDetails = (data: ErpSystemOrder, configs = {}) =>
    request<RErpSystemOrderVo, any>({
      url: `/order/getOrderDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetMatchedById
   * @summary getMatchedById
   * @request POST:/order/getMatchedById
   */
  getMatchedById = (data: ErpSystemOrderProdMatch, configs = {}) =>
    request<RErpSystemOrderProdMatch, any>({
      url: `/order/getMatchedById`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetErpExaminePage
   * @summary getErpExaminePage
   * @request POST:/order/getErpExaminePage
   */
  getErpExaminePage = (data: ErpSystemOrderExamineQo, configs = {}) =>
    request<RPageErpProduceFlowVo, any>({
      url: `/order/getErpExaminePage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetEmployeeExport
   * @summary 同步订单
   * @request POST:/order/getEmployeeExport
   */
  getEmployeeExport = (data: ErpSystemOrderQo, configs = {}) =>
    request<void, any>({
      url: `/order/getEmployeeExport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetDetailsByThirdNo
   * @summary 获取点三订单详情ByThirdNo
   * @request POST:/order/getDetailsByThirdNo
   */
  getDetailsByThirdNo = (data: ErpSystemOrder, configs = {}) =>
    request<RErpSystemOrderVo, any>({
      url: `/order/getDetailsByThirdNo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetDetailsByNo
   * @summary 获取点三订单详情,通过三方id
   * @request POST:/order/getDetailsByNO
   */
  getDetailsByNo = (data: ErpSystemOrder, configs = {}) =>
    request<RErpSystemOrderVo, any>({
      url: `/order/getDetailsByNO`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetDsRefundOrderV2
   * @summary 拉取手动拉取24小时内返现单V2
   * @request POST:/order/getDSRefundOrderV2
   */
  getDsRefundOrderV2 = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/order/getDSRefundOrderV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetDsRebateOrderV2
   * @summary 拉取手动拉取24小时内T单V2
   * @request POST:/order/getDSRebateOrderV2
   */
  getDsRebateOrderV2 = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/order/getDSRebateOrderV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetBoxOrder
   * @summary 接收点三订单
   * @request POST:/order/getBoxOrder
   */
  getBoxOrder = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/order/getBoxOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetBoxOrderList
   * @summary 获取点三礼盒订单列表
   * @request POST:/order/getBoxOrderList
   */
  getBoxOrderList = (data: ErpSystemOrderQo, configs = {}) =>
    request<RPageErpSystemOrderVo, any>({
      url: `/order/getBoxOrderList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name DeleteOrder
   * @summary 批量删除订单
   * @request POST:/order/deleteOrder
   */
  deleteOrder = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/order/deleteOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name DelErpExamineBatch
   * @summary delErpExamineBatch
   * @request POST:/order/delErpExamineBatch
   */
  delErpExamineBatch = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/order/delErpExamineBatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name CreatOrder
   * @summary 创建订单
   * @request POST:/order/creatOrder
   */
  creatOrder = (data: ErpSystemOrder, configs = {}) =>
    request<RObject, any>({
      url: `/order/creatOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name CreatOrderFromMarket
   * @summary 商城订单创建订单
   * @request POST:/order/creatOrderFromMarket
   */
  creatOrderFromMarket = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/order/creatOrderFromMarket`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name CostExport
   * @summary 获取生产大单列表
   * @request POST:/order/costExport
   */
  costExport = (data: ErpSystemOrderQo, configs = {}) =>
    request<void, any>({
      url: `/order/costExport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name ClearMark
   * @summary 清空标志
   * @request POST:/order/clearMark
   */
  clearMark = (data: ErpSystemOrderProd, configs = {}) =>
    request<RObject, any>({
      url: `/order/clearMark`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name CancelIncrement
   * @summary 取消标T
   * @request POST:/order/cancelIncrement
   */
  cancelIncrement = (data: Oid[], configs = {}) =>
    request<RObject, any>({
      url: `/order/cancelIncrement`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetOrderIds
   * @summary 点三订单号
   * @request GET:/order/orderIds
   */
  getOrderIds = (configs = {}) =>
    request<RListString, any>({
      url: `/order/orderIds`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetPaymentSlip
   * @summary 重新获取支付宝链接
   * @request GET:/order/getPaymentSlip
   */
  getPaymentSlip = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/order/getPaymentSlip`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetOrderFormula
   * @summary 获取利润公式
   * @request GET:/order/getOrderFormula
   */
  getOrderFormula = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/order/getOrderFormula`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetErpProduceCount
   * @summary 获取ERP面板
   * @request GET:/order/getErpProduceCount
   */
  getErpProduceCount = (configs = {}) =>
    request<RErpProduceCount, any>({
      url: `/order/getErpProduceCount`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetDsRefundOrder
   * @summary 拉取手动拉取24小时内返现单
   * @request GET:/order/getDSRefundOrder
   */
  getDsRefundOrder = (configs = {}) =>
    request<RObject, any>({
      url: `/order/getDSRefundOrder`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetDsRebateOrder
   * @summary 拉取手动拉取24小时内T单
   * @request GET:/order/getDSRebateOrder
   */
  getDsRebateOrder = (configs = {}) =>
    request<RObject, any>({
      url: `/order/getDSRebateOrder`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name GetBoxOrderIds
   * @summary 点三礼盒订单号
   * @request GET:/order/getBoxOrderIds
   */
  getBoxOrderIds = (configs = {}) =>
    request<RListString, any>({
      url: `/order/getBoxOrderIds`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 订单模块
   * @name DownloadFile
   * @summary 下载文件
   * @request GET:/order/downloadFile
   */
  downloadFile = (
    query: {
      code: string
    },
    configs = {}
  ) =>
    request<string[], any>({
      url: `/order/downloadFile`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new OrderAPI()
