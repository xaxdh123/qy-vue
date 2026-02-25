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
  wapPay = (query: { orderSettlement: MarketSystemOrderSettlement }) =>
    request<string, any>({
      url: `/api/wxPay/wapPay`,
      method: 'GET',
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
  wapPay2 = (query: { orderSettlement: MarketSystemOrderSettlement }) =>
    request<string, any>({
      url: `/api/wxPay/wapPay`,
      method: 'POST',
      params: query
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name Refund
   * @request GET:/api/wxPay/refund
   */
  refund = (query?: { transactionId?: string; outTradeNo?: string }) =>
    request<string, any>({
      url: `/api/wxPay/refund`,
      method: 'GET',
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
  refund2 = (query?: { transactionId?: string; outTradeNo?: string }) =>
    request<string, any>({
      url: `/api/wxPay/refund`,
      method: 'POST',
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
    }
  ) =>
    request<string, any>({
      url: `/api/wxPay/refundQuery`,
      method: 'GET',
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
    }
  ) =>
    request<string, any>({
      url: `/api/wxPay/refundQuery`,
      method: 'POST',
      params: query
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name RefundNotify
   * @request GET:/api/wxPay/refundNotify
   */
  refundNotify = () =>
    request<string, any>({
      url: `/api/wxPay/refundNotify`,
      method: 'GET'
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
  refundNotify2 = () =>
    request<string, any>({
      url: `/api/wxPay/refundNotify`,
      method: 'POST'
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name QueryOrder
   * @request GET:/api/wxPay/queryOrder
   */
  queryOrder = (query?: { transactionId?: string; outTradeNo?: string }) =>
    request<string, any>({
      url: `/api/wxPay/queryOrder`,
      method: 'GET',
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
  queryOrder2 = (query?: { transactionId?: string; outTradeNo?: string }) =>
    request<string, any>({
      url: `/api/wxPay/queryOrder`,
      method: 'POST',
      params: query
    })
  /**
   * No description
   *
   * @tags api-wx-pay-controller
   * @name PayNotify
   * @request GET:/api/wxPay/payNotify
   */
  payNotify = () =>
    request<string, any>({
      url: `/api/wxPay/payNotify`,
      method: 'GET'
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
  payNotify2 = () =>
    request<string, any>({
      url: `/api/wxPay/payNotify`,
      method: 'POST'
    })
}

export default new ApiAPI()
