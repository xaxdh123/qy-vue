import type { AjaxResult, PriceForm, PricePage, SelfDefineConfig } from './data-contracts'
import request from './http-client'

class SelfDefineConfigAPI {
  /**
   * No description
   *
   * @tags 自定义函数配置接口
   * @name UpConfig
   * @summary 修改自定义函数
   * @request POST:/selfDefineConfig/upConfig
   */
  upConfig = (data: SelfDefineConfig, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/selfDefineConfig/upConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义函数配置接口
   * @name SaveConfig
   * @summary 新增自定义函数
   * @request POST:/selfDefineConfig/saveConfig
   */
  saveConfig = (data: SelfDefineConfig, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/selfDefineConfig/saveConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义函数配置接口
   * @name GetConfig
   * @summary 获取自定义函数
   * @request POST:/selfDefineConfig/getConfig
   */
  getConfig = (data: PricePage, configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/selfDefineConfig/getConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义函数配置接口
   * @name GetConfigPage
   * @summary 分页查询自定义函数基本信息
   * @request POST:/selfDefineConfig/getConfigPage
   */
  getConfigPage = (data: PricePage, configs = {}) =>
    request<PriceForm, AjaxResult>({
      url: `/selfDefineConfig/getConfigPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 自定义函数配置接口
   * @name DelConfig
   * @summary 批量删除自定义函数
   * @request POST:/selfDefineConfig/delConfig
   */
  delConfig = (data: string[], configs = {}) =>
    request<AjaxResult, AjaxResult>({
      url: `/selfDefineConfig/delConfig`,
      method: 'POST',
      ...configs,
      data: data
    })
}

export default new SelfDefineConfigAPI()
