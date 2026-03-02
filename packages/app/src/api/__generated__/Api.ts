import type { MarketSystemOrderSettlement } from './data-contracts'
import request from './http-client'

class ApiAPI {
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name WapPay
   * @request GET:/api/wxPay/wapPay
   */
  wapPay = (
    query: {
      orderSettlement: MarketSystemOrderSettlement
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/api/wxPay/wapPay`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name WapPay2
   * @request POST:/api/wxPay/wapPay
   * @originalName wapPay
   * @duplicate
   */
  wapPay2 = (
    query: {
      orderSettlement: MarketSystemOrderSettlement
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/api/wxPay/wapPay`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name Refund
   * @request GET:/api/wxPay/refund
   */
  refund = (
    query?: {
      transactionId?: string
      outTradeNo?: string
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/api/wxPay/refund`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name Refund2
   * @request POST:/api/wxPay/refund
   * @originalName refund
   * @duplicate
   */
  refund2 = (
    query?: {
      transactionId?: string
      outTradeNo?: string
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/api/wxPay/refund`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name RefundQuery
   * @request GET:/api/wxPay/refundQuery
   */
  refundQuery = (
    query: {
      transactionId: string
      out_trade_no: string
      out_refund_no: string
      refund_id: string
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/api/wxPay/refundQuery`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name RefundQuery2
   * @request POST:/api/wxPay/refundQuery
   * @originalName refundQuery
   * @duplicate
   */
  refundQuery2 = (
    query: {
      transactionId: string
      out_trade_no: string
      out_refund_no: string
      refund_id: string
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/api/wxPay/refundQuery`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name RefundNotify
   * @request GET:/api/wxPay/refundNotify
   */
  refundNotify = (configs = {}) =>
    request<string, any>({
      url: `/api/wxPay/refundNotify`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name RefundNotify2
   * @request POST:/api/wxPay/refundNotify
   * @originalName refundNotify
   * @duplicate
   */
  refundNotify2 = (configs = {}) =>
    request<string, any>({
      url: `/api/wxPay/refundNotify`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name QueryOrder
   * @request GET:/api/wxPay/queryOrder
   */
  queryOrder = (
    query?: {
      transactionId?: string
      outTradeNo?: string
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/api/wxPay/queryOrder`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name QueryOrder2
   * @request POST:/api/wxPay/queryOrder
   * @originalName queryOrder
   * @duplicate
   */
  queryOrder2 = (
    query?: {
      transactionId?: string
      outTradeNo?: string
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/api/wxPay/queryOrder`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name PayNotify
   * @request GET:/api/wxPay/payNotify
   */
  payNotify = (configs = {}) =>
    request<string, any>({
      url: `/api/wxPay/payNotify`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name PayNotify2
   * @request POST:/api/wxPay/payNotify
   * @originalName payNotify
   * @duplicate
   */
  payNotify2 = (configs = {}) =>
    request<string, any>({
      url: `/api/wxPay/payNotify`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags api-ali-pay-controller
   * @name WapPay3
   * @request POST:/api/alipay/wapPay
   * @originalName wapPay
   * @duplicate
   */
  wapPay3 = (data: MarketSystemOrderSettlement, configs = {}) =>
    request<string, any>({
      url: `/api/alipay/wapPay`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags api-ali-pay-controller
   * @name StartPay
   * @request POST:/api/alipay/payOrder
   */
  startPay = (data: MarketSystemOrderSettlement, configs = {}) =>
    request<string, any>({
      url: `/api/alipay/payOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags api-ali-pay-controller
   * @name PayNotify3
   * @request POST:/api/alipay/notify
   * @originalName payNotify
   * @duplicate
   */
  payNotify3 = (configs = {}) =>
    request<string, any>({
      url: `/api/alipay/notify`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags api-ali-pay-controller
   * @name TradeQuery
   * @request GET:/api/alipay/query
   */
  tradeQuery = (
    query: {
      orderNo: string
    },
    configs = {}
  ) =>
    request<string, any>({
      url: `/api/alipay/query`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new ApiAPI()
