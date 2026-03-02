import type {
  ErpS3FlagRuleQo,
  ErpS3FlagRuleVo,
  ErpS3ProductMatch,
  ErpS3ProductMatchQo,
  ErpS3PushOrder,
  ErpS3PushOrderQo,
  ErpS3RefundOrder,
  ErpS3RefundOrderQo,
  ErpS3StrategyMapping,
  ErpS3StrategyMappingQo,
  ErpS3StrategyMappingVo,
  ErpS3StrategyStep,
  ErpS3StrategyStepQo,
  JsonNode,
  RObject
} from './data-contracts'
import request from './http-client'

class S3API {
  /**
   * No description
   *
   * @tags s3
   * @name UpdateS3StrategyStep
   * @summary 更新点三店铺订单策略节点
   * @request POST:/s3/updateS3StrategyStep
   */
  updateS3StrategyStep = (data: ErpS3StrategyStep, configs = {}) =>
    request<RObject, any>({
      url: `/s3/updateS3StrategyStep`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name UpdateS3Mapping
   * @summary 更新点三店铺订单策略
   * @request POST:/s3/updateS3Mapping
   */
  updateS3Mapping = (data: ErpS3StrategyMappingVo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/updateS3Mapping`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name UpdateS3FlagRule
   * @summary 更新点三店铺订单规则
   * @request POST:/s3/updateS3FlagRule
   */
  updateS3FlagRule = (data: ErpS3FlagRuleVo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/updateS3FlagRule`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name SaveS3ProductMatch
   * @summary 保存点三店铺商品匹配
   * @request POST:/s3/saveS3ProductMatch
   */
  saveS3ProductMatch = (data: ErpS3ProductMatch[], configs = {}) =>
    request<RObject, any>({
      url: `/s3/saveS3ProductMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name ParseRefundOrder
   * @summary 点三店铺售后推送
   * @request POST:/s3/parseRefundOrder
   */
  parseRefundOrder = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/s3/parseRefundOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name ParsePushOrder
   * @summary 点三店铺售后推送
   * @request POST:/s3/parsePushOrder
   */
  parsePushOrder = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/s3/parsePushOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetShopGoods
   * @summary 店铺商品查询
   * @request POST:/s3/getShopGoods
   */
  getShopGoods = (data: ErpS3ProductMatchQo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getShopGoods`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetSellingWareByMatch
   * @summary 获取商品详情根据S3sku
   * @request POST:/s3/getSellingWareByMatch
   */
  getSellingWareByMatch = (data: ErpS3ProductMatchQo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getSellingWareByMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3StrategyStepList
   * @summary 获取点三店铺订单策略节点列表
   * @request POST:/s3/getS3StrategyStepList
   */
  getS3StrategyStepList = (data: ErpS3StrategyStepQo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3StrategyStepList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3StrategyDetails
   * @summary 获取店铺策略节点详情
   * @request POST:/s3/getS3StrategyDetails
   */
  getS3StrategyDetails = (data: ErpS3StrategyStep, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3StrategyDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3RefundList
   * @summary 获取店铺售后订单列表
   * @request POST:/s3/getS3RefundList
   */
  getS3RefundList = (data: ErpS3RefundOrderQo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3RefundList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3RefundDetails
   * @summary 获取店铺售后订单详情
   * @request POST:/s3/getS3RefundDetails
   */
  getS3RefundDetails = (data: ErpS3RefundOrder, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3RefundDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3ProductMatchList
   * @summary 获取商品详情根据S3sku
   * @request POST:/s3/getS3ProductMatchList
   */
  getS3ProductMatchList = (data: ErpS3ProductMatchQo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3ProductMatchList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3OrderList
   * @summary 获取点三店铺订单列表
   * @request POST:/s3/getS3OrderList
   */
  getS3OrderList = (data: ErpS3PushOrderQo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3OrderList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3OrderFlowList
   * @summary 获取点三店铺订单列表
   * @request POST:/s3/getS3OrderFlowList
   */
  getS3OrderFlowList = (data: ErpS3PushOrderQo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3OrderFlowList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3OrderDetails
   * @summary 获取点三店铺订单详情
   * @request POST:/s3/getS3OrderDetails
   */
  getS3OrderDetails = (data: ErpS3PushOrder, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3OrderDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3OrderDetailsByNo
   * @summary 获取点三店铺订单详情(根据订单号)
   * @request POST:/s3/getS3OrderDetailsByNo
   */
  getS3OrderDetailsByNo = (data: ErpS3PushOrder, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3OrderDetailsByNo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3MappingList
   * @summary 获取点三店铺订单策略列表
   * @request POST:/s3/getS3MappingList
   */
  getS3MappingList = (data: ErpS3StrategyMappingQo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3MappingList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3MappingDetails
   * @summary 获取店铺策略详情
   * @request POST:/s3/getS3MappingDetails
   */
  getS3MappingDetails = (data: ErpS3StrategyMapping, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3MappingDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3FlagRuleList
   * @summary 获取点三店铺订单规则列表
   * @request POST:/s3/getS3FlagRuleList
   */
  getS3FlagRuleList = (data: ErpS3FlagRuleQo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3FlagRuleList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3FlagRuleDetails
   * @summary 获取点三店铺订单规则详情
   * @request POST:/s3/getS3FlagRuleDetails
   */
  getS3FlagRuleDetails = (data: ErpS3FlagRuleVo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3FlagRuleDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name ErpThirdRefundPush
   * @summary 点三店铺售后推送
   * @request POST:/s3/erpThirdRefundPush
   */
  erpThirdRefundPush = (
    query: {
      method: string
      appKey: string
      timestamp: string
      sign: string
      tag: string
      reqId: string
    },
    data: JsonNode,
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/s3/erpThirdRefundPush`,
      method: 'POST',
      ...configs,
      params: query,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name ErpThirdOrderPush
   * @summary 点三店铺订单推送
   * @request POST:/s3/erpThirdOrderPush
   */
  erpThirdOrderPush = (
    query: {
      method: string
      appKey: string
      timestamp: string
      sign: string
      tag: string
      reqId: string
    },
    data: JsonNode,
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/s3/erpThirdOrderPush`,
      method: 'POST',
      ...configs,
      params: query,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name ErpThirdLinesPush
   * @summary 点三店铺售后推送
   * @request POST:/s3/erpThirdLinesPush
   */
  erpThirdLinesPush = (
    query: {
      method: string
      appKey: string
      timestamp: string
      sign: string
      tag: string
      reqId: string
    },
    data: string,
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/s3/erpThirdLinesPush`,
      method: 'POST',
      ...configs,
      params: query,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name DelS3StrategyStep
   * @summary 删除点三店铺订单策略节点
   * @request POST:/s3/delS3StrategyStep
   */
  delS3StrategyStep = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/s3/delS3StrategyStep`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name DelS3Mapping
   * @summary 删除点三店铺订单策略
   * @request POST:/s3/delS3Mapping
   */
  delS3Mapping = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/s3/delS3Mapping`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name DelS3FlagRule
   * @summary 删除点三店铺订单规则
   * @request POST:/s3/delS3FlagRule
   */
  delS3FlagRule = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/s3/delS3FlagRule`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name DelBatchS3ProductMatch
   * @summary 批量删除商品详情根据
   * @request POST:/s3/delBatchS3ProductMatch
   */
  delBatchS3ProductMatch = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/s3/delBatchS3ProductMatch`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name AddS3StrategyStep
   * @summary 添加点三店铺订单策略节点
   * @request POST:/s3/addS3StrategyStep
   */
  addS3StrategyStep = (data: ErpS3StrategyStep, configs = {}) =>
    request<RObject, any>({
      url: `/s3/addS3StrategyStep`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name AddS3Mapping
   * @summary 添加点三店铺订单策略
   * @request POST:/s3/addS3Mapping
   */
  addS3Mapping = (data: ErpS3StrategyMappingVo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/addS3Mapping`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name AddS3FlagRule
   * @summary 添加点三店铺订单规则
   * @request POST:/s3/addS3FlagRule
   */
  addS3FlagRule = (data: ErpS3FlagRuleVo, configs = {}) =>
    request<RObject, any>({
      url: `/s3/addS3FlagRule`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3OrderDetailsByOid
   * @summary 获取点三店铺订单详情(根据订单号)
   * @request GET:/s3/getS3OrderDetailsByOid
   */
  getS3OrderDetailsByOid = (
    query: {
      refOid: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/s3/getS3OrderDetailsByOid`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags s3
   * @name GetS3FlagRuleField
   * @summary 获取点三店铺订单规则字段
   * @request GET:/s3/getS3FlagRuleField
   */
  getS3FlagRuleField = (configs = {}) =>
    request<RObject, any>({
      url: `/s3/getS3FlagRuleField`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags s3
   * @name DelS3ProductMatchByPosCode
   * @summary 按店铺posCode删除商品匹配
   * @request GET:/s3/delS3ProductMatchByPosCode
   */
  delS3ProductMatchByPosCode = (
    query: {
      posCode: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/s3/delS3ProductMatchByPosCode`,
      method: 'GET',
      ...configs,
      params: query
    })
}

export default new S3API()
