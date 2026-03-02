import type {
  ErpProduceDesign,
  ErpProduceFinanceAccount,
  ErpProduceFinanceAccountQo,
  ErpProduceFinanceOrderQo,
  ErpProduceFinanceOrderVo,
  ErpProduceFlow,
  ErpProduceFlowDto,
  ErpProduceFlowQo,
  ErpProduceFlowVo,
  ErpSystemFinanceVo,
  FlowDeliverRemarkReq,
  JsonNode,
  RErpProduceFlowVo,
  RErpSystemFinanceVo,
  RFinishedProduct,
  RListErpProduceFlow,
  RObject,
  RPageErpProduceFinanceAccount,
  RPageErpProduceFlow,
  RPageErpSystemFinanceVo,
  RString
} from './data-contracts'
import request from './http-client'

class FlowAPI {
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name UploadCustomFile
   * @summary 上传客户源文件
   * @request POST:/flow/uploadCustomFile
   */
  uploadCustomFile = (
    data: {
      /** @format binary */
      file?: File
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/flow/uploadCustomFile`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name UpdateProduceFlow
   * @summary 修改生产大单
   * @request POST:/flow/updateProduceFlow
   */
  updateProduceFlow = (data: ErpProduceFlowVo, configs = {}) =>
    request<RObject, any>({
      url: `/flow/updateProduceFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name UpdateFinanceStatus
   * @summary updateFinanceOrder
   * @request POST:/flow/updateFinanceStatus
   */
  updateFinanceStatus = (data: ErpSystemFinanceVo, configs = {}) =>
    request<RObject, any>({
      url: `/flow/updateFinanceStatus`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name UpdateFinanceOrder
   * @summary updateFinanceOrder
   * @request POST:/flow/updateFinanceOrder
   */
  updateFinanceOrder = (data: ErpProduceFinanceOrderVo, configs = {}) =>
    request<RObject, any>({
      url: `/flow/updateFinanceOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name UpdateFinanceAccount
   * @summary updateFinanceAccount
   * @request POST:/flow/updateFinanceAccount
   */
  updateFinanceAccount = (data: ErpProduceFinanceAccount, configs = {}) =>
    request<RObject, any>({
      url: `/flow/updateFinanceAccount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name UpdateErpStatus
   * @summary 生产修改Erp生产大单
   * @request POST:/flow/updateErpStatus
   */
  updateErpStatus = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/flow/updateErpStatus`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name UpdateErpFlowUserNike
   * @summary 修改跟单人
   * @request POST:/flow/updateErpFlowUserNike
   */
  updateErpFlowUserNike = (data: Record<string, string>, configs = {}) =>
    request<RObject, any>({
      url: `/flow/updateErpFlowUserNike`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name SyncDesignTime
   * @summary 同步点三设计单时间节点
   * @request POST:/flow/syncDesignTime
   */
  syncDesignTime = (data: ErpProduceFlowQo, configs = {}) =>
    request<RString, any>({
      url: `/flow/syncDesignTime`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name SetFlowGroupChat
   * @summary 设置生产大单群聊
   * @request POST:/flow/setFlowGroupChat
   */
  setFlowGroupChat = (data: ErpProduceFlow, configs = {}) =>
    request<RObject, any>({
      url: `/flow/setFlowGroupChat`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name SetFlowDeliverRemark
   * @summary 设置发货备注
   * @request POST:/flow/setFlowDeliverRemark
   */
  setFlowDeliverRemark = (data: FlowDeliverRemarkReq, configs = {}) =>
    request<RObject, any>({
      url: `/flow/setFlowDeliverRemark`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name RevertProduce
   * @summary 初始状态大单打回erp
   * @request POST:/flow/revertProduce
   */
  revertProduce = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/flow/revertProduce`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name RepeatedFlow
   * @summary 复制生产大单
   * @request POST:/flow/repeatedFlow
   */
  repeatedFlow = (data: ErpProduceFlowVo, configs = {}) =>
    request<RObject, any>({
      url: `/flow/repeatedFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name QuoteProduceFlow
   * @summary quoteProduceFlow
   * @request POST:/flow/quoteProduceFlow
   */
  quoteProduceFlow = (data: ErpProduceFlow, configs = {}) =>
    request<RObject, any>({
      url: `/flow/quoteProduceFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name PushProduceFlow
   * @summary 生产大单推送到生产系统
   * @request POST:/flow/pushProduceFlow
   */
  pushProduceFlow = (data: ErpProduceFlowQo, configs = {}) =>
    request<RObject, any>({
      url: `/flow/pushProduceFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name ProduceFlowComplete
   * @summary 完成生产大单
   * @request POST:/flow/produceFlowComplete
   */
  produceFlowComplete = (data: ErpProduceFlow, configs = {}) =>
    request<RObject, any>({
      url: `/flow/produceFlowComplete`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProduceFlowList
   * @summary 获取礼盒生产大单列表
   * @request POST:/flow/list
   */
  getProduceFlowList = (data: ErpProduceFlowQo, configs = {}) =>
    request<RPageErpProduceFlow, any>({
      url: `/flow/list`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetUserIdByWwName
   * @summary 根据wwname获取userid
   * @request POST:/flow/getUserIdByWwName
   */
  getUserIdByWwName = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/flow/getUserIdByWwName`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetUnauditedFlowCount
   * @summary 获取打样未审核大单数量
   * @request POST:/flow/getUnauditedFlowCount
   */
  getUnauditedFlowCount = (data: ErpProduceFlowQo, configs = {}) =>
    request<RObject, any>({
      url: `/flow/getUnauditedFlowCount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetPzUnauditedFlowCount
   * @summary 获取打样未审核大单数量
   * @request POST:/flow/getPZUnauditedFlowCount
   */
  getPzUnauditedFlowCount = (data: ErpProduceFlowQo, configs = {}) =>
    request<RObject, any>({
      url: `/flow/getPZUnauditedFlowCount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetPzOverruleFlowCount
   * @summary 获取驳回大单数量
   * @request POST:/flow/getPZOverruleFlowCount
   */
  getPzOverruleFlowCount = (data: ErpProduceFlowQo, configs = {}) =>
    request<RObject, any>({
      url: `/flow/getPZOverruleFlowCount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetPzFlowList
   * @summary 获取平张生产大单列表
   * @request POST:/flow/getPZFlowList
   */
  getPzFlowList = (data: ErpProduceFlowQo, configs = {}) =>
    request<RPageErpProduceFlow, any>({
      url: `/flow/getPZFlowList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetOverruleFlowCount
   * @summary 获取驳回大单数量
   * @request POST:/flow/getOverruleFlowCount
   */
  getOverruleFlowCount = (data: ErpProduceFlowQo, configs = {}) =>
    request<RObject, any>({
      url: `/flow/getOverruleFlowCount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetFlowTimeNode
   * @summary 订单时间节点
   * @request POST:/flow/getFlowTimeNode
   */
  getFlowTimeNode = (
    query: {
      flowNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/flow/getFlowTimeNode`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetFinanceOrderPage
   * @summary getFinanceOrderPage
   * @request POST:/flow/getFinanceOrderPage
   */
  getFinanceOrderPage = (data: ErpProduceFinanceOrderQo, configs = {}) =>
    request<RPageErpSystemFinanceVo, any>({
      url: `/flow/getFinanceOrderPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetFinanceAccountPage
   * @summary getFinanceAccountPage
   * @request POST:/flow/getFinanceAccountPage
   */
  getFinanceAccountPage = (data: ErpProduceFinanceAccountQo, configs = {}) =>
    request<RPageErpProduceFinanceAccount, any>({
      url: `/flow/getFinanceAccountPage`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name ExportOffline
   * @summary 导出线下单数据
   * @request POST:/flow/exportOffline
   */
  exportOffline = (data: ErpProduceFlowQo, configs = {}) =>
    request<void, any>({
      url: `/flow/exportOffline`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name ExcelExport
   * @summary 获取生产大单列表
   * @request POST:/flow/excelExport
   */
  excelExport = (data: ErpProduceFlowQo, configs = {}) =>
    request<void, any>({
      url: `/flow/excelExport`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name ExcelExportTimeNode
   * @summary 导出订单时间节点
   * @request POST:/flow/excelExportTimeNode
   */
  excelExportTimeNode = (data: ErpProduceFlowQo, configs = {}) =>
    request<void, any>({
      url: `/flow/excelExportTimeNode`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name DeleteProduceFlow
   * @summary 批量删除生产大单
   * @request POST:/flow/deleteProduceFlow
   */
  deleteProduceFlow = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/flow/deleteProduceFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name DeleteFinanceAccount
   * @summary deleteFinanceAccount
   * @request POST:/flow/deleteFinanceAccount
   */
  deleteFinanceAccount = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/flow/deleteFinanceAccount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name CreateFlowFromMarket
   * @summary 商城订单创建生产单
   * @request POST:/flow/createFlowFromMarket
   */
  createFlowFromMarket = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/flow/createFlowFromMarket`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name CreatFlow
   * @summary 获取打样未审核大单数量
   * @request POST:/flow/creatFlow
   */
  creatFlow = (data: ErpProduceFlowDto, configs = {}) =>
    request<RObject, any>({
      url: `/flow/creatFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name CreateBatchProduceFlow
   * @summary 创建生产大单批量
   * @request POST:/flow/creatBatchProduceFlow
   */
  createBatchProduceFlow = (data: ErpProduceFlowDto, configs = {}) =>
    request<RObject, any>({
      url: `/flow/creatBatchProduceFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name CopyDyFlow
   * @summary 复制打样生产大单
   * @request POST:/flow/copyDYFlow
   */
  copyDyFlow = (data: ErpProduceFlowVo, configs = {}) =>
    request<RObject, any>({
      url: `/flow/copyDYFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name AutoRecordOrder
   * @summary 自动录单
   * @request POST:/flow/autoRecordOrder
   */
  autoRecordOrder = (configs = {}) =>
    request<RString, any>({
      url: `/flow/autoRecordOrder`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name ApprovedFlow
   * @summary 审核生产大单
   * @request POST:/flow/approvedFlow
   */
  approvedFlow = (data: ErpProduceFlow, configs = {}) =>
    request<RObject, any>({
      url: `/flow/approvedFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name ApprovedFlowArchive
   * @summary 审核大单稿件
   * @request POST:/flow/approvedFlowArchive
   */
  approvedFlowArchive = (data: ErpProduceFlow, configs = {}) =>
    request<RObject, any>({
      url: `/flow/approvedFlowArchive`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name AdditionalFlow
   * @summary 创建补单
   * @request POST:/flow/additionalFlow
   */
  additionalFlow = (data: ErpProduceFlowDto, configs = {}) =>
    request<RObject, any>({
      url: `/flow/additionalFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name AddFinanceAccount
   * @summary addFinanceAccount
   * @request POST:/flow/addFinanceAccount
   */
  addFinanceAccount = (data: ErpProduceFinanceAccount, configs = {}) =>
    request<RObject, any>({
      url: `/flow/addFinanceAccount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name AddCustomCostAmount
   * @summary 新增系统单成本报价
   * @request POST:/flow/addCustomCostAmount
   */
  addCustomCostAmount = (data: ErpProduceFlowVo[], configs = {}) =>
    request<RObject, any>({
      url: `/flow/addCustomCostAmount`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetSystemFlowByFlowNo
   * @summary 获取同系统单大单列表
   * @request GET:/flow/getSystemFlowByFlowNo
   */
  getSystemFlowByFlowNo = (
    query: {
      flow: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/flow/getSystemFlowByFlowNo`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProductDetails
   * @summary 生产大单数据详情
   * @request GET:/flow/getProductDetails
   */
  getProductDetails = (
    query: {
      id: string
    },
    configs = {}
  ) =>
    request<RFinishedProduct, any>({
      url: `/flow/getProductDetails`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProduceFlow
   * @request GET:/flow/getProduceFlow
   */
  getProduceFlow = (configs = {}) =>
    request<RListErpProduceFlow, any>({
      url: `/flow/getProduceFlow`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProduceFlowByPhone
   * @summary 获取生产单根据手机号
   * @request GET:/flow/getProduceFlowByPhone
   */
  getProduceFlowByPhone = (
    query: {
      phone: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/flow/getProduceFlowByPhone`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProduceDetails
   * @summary 生产大单详情
   * @request GET:/flow/getProduceDetails
   */
  getProduceDetails = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<RString, any>({
      url: `/flow/getProduceDetails`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetGroupProduce
   * @summary 生产大单详情(一组)
   * @request GET:/flow/getGroupProduce
   */
  getGroupProduce = (
    query: {
      /** @format int64 */
      id: number
    },
    configs = {}
  ) =>
    request<RString, any>({
      url: `/flow/getGroupProduce`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetFlowCount
   * @summary 获取生产大单数量
   * @request GET:/flow/getFlowCount
   */
  getFlowCount = (
    query: {
      systemNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/flow/getFlowCount`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetFinanceOrderBySystemNo
   * @summary getFinanceOrderBySystemNo
   * @request GET:/flow/getFinanceOrderBySystemNo
   */
  getFinanceOrderBySystemNo = (
    query: {
      recordId: string
    },
    configs = {}
  ) =>
    request<RErpSystemFinanceVo, any>({
      url: `/flow/getFinanceOrderBySystemNo`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetFinanceOrderByNo
   * @summary getFinanceOrderByNo
   * @request GET:/flow/getFinanceOrderByNo
   */
  getFinanceOrderByNo = (
    query: {
      flowNo: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/flow/getFinanceOrderByNo`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetDetailsByNo
   * @summary 生产大单详情(FlowNo)
   * @request GET:/flow/getDetailsByNo
   */
  getDetailsByNo = (
    query: {
      no: string
    },
    configs = {}
  ) =>
    request<RErpProduceFlowVo, any>({
      url: `/flow/getDetailsByNo`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetDesignData
   * @request GET:/flow/getDesignData
   */
  getDesignData = (
    query: {
      order: string
    },
    configs = {}
  ) =>
    request<ErpProduceDesign[], any>({
      url: `/flow/getDesignData`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name CreateSystemNo
   * @summary 生成系统单号
   * @request GET:/flow/createSystemNo
   */
  createSystemNo = (configs = {}) =>
    request<RObject, any>({
      url: `/flow/createSystemNo`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name Aaabbb
   * @request GET:/flow/aaabbb
   */
  aaabbb = (configs = {}) =>
    request<RObject, any>({
      url: `/flow/aaabbb`,
      method: 'GET',
      ...configs
    })
}

export default new FlowAPI()
