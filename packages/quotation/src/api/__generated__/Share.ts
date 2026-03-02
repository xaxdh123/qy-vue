import type { AjaxResult, ShareOrderSnapQuote, ShareOrderSnapQuoteQo } from './data-contracts'
import request from './http-client'

class ShareAPI {
  /**
   * No description
   *
   * @tags 分享
   * @name GetShareList
   * @request POST:/share/getShareList
   */
  getShareList = (data: ShareOrderSnapQuoteQo, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/share/getShareList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 分享
   * @name GetShareDetail
   * @request POST:/share/getShareDetail
   */
  getShareDetail = (data: ShareOrderSnapQuote, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/share/getShareDetail`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 分享
   * @name AddShare
   * @request POST:/share/addShare
   */
  addShare = (data: Record<string, any>, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/share/addShare`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new ShareAPI()
