import type {
  BaseList,
  CopyERPFileDTO,
  FlowOrderVo,
  JsonNode,
  ProduceFlowOrder,
  ProduceFlowOrderDesign,
  ProduceFlowOrderExtra,
  ProduceFlowOrderNoQo,
  ProduceFlowOrderQo,
  RArrayNode,
  RListProduceFlowOrder,
  RListProduceFlowOrderDesign,
  RListProduceFlowOrderVo,
  RMapStringFlowNode,
  RMapStringObject,
  RObject,
  RPageProduceFlowOrderVo,
  RProduceArrangeOrderNormalVo,
  RProduceFlowOrderDto,
  RProductionCount,
  SplitProductionOrderDTO
} from './data-contracts'
import request from './http-client'

class ProduceAPI {
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name UpdateFlowToErp
   * @request POST:/produce/updateFlowToErp
   */
  updateFlowToErp = (data: ProduceFlowOrderExtra[], configs = {}) =>
    request<RObject, any>({
      url: `/produce/updateFlowToErp`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name UpdateFlowOrder
   * @summary 修改生产大单
   * @request POST:/produce/updateFlowOrder
   */
  updateFlowOrder = (data: FlowOrderVo, configs = {}) =>
    request<RObject, any>({
      url: `/produce/updateFlowOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name UpdateErpFlowUserNike
   * @summary 修改生产订单跟单人
   * @request POST:/produce/updateErpFlowUserNike
   */
  updateErpFlowUserNike = (data: ProduceFlowOrder, configs = {}) =>
    request<RObject, any>({
      url: `/produce/updateErpFlowUserNike`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name UpdateDesign
   * @summary 修改设计单(临时使用)
   * @request POST:/produce/updateDesign
   */
  updateDesign = (data: ProduceFlowOrderDesign, configs = {}) =>
    request<RObject, any>({
      url: `/produce/updateDesign`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name SplitProductionOrder
   * @summary 生产大单拆分
   * @request POST:/produce/splitProductionOrder
   */
  splitProductionOrder = (data: SplitProductionOrderDTO, configs = {}) =>
    request<RObject, any>({
      url: `/produce/splitProductionOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name SaveErpProduce
   * @request POST:/produce/saveErpProduce
   */
  saveErpProduce = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/produce/saveErpProduce`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name SaveDesignInterim
   * @summary 保存设计单(临时使用)
   * @request POST:/produce/saveDesignInterim
   */
  saveDesignInterim = (data: ProduceFlowOrderDesign, configs = {}) =>
    request<RObject, any>({
      url: `/produce/saveDesignInterim`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name RevertProduce
   * @request POST:/produce/revertProduce
   */
  revertProduce = (data: ProduceFlowOrderExtra, configs = {}) =>
    request<RObject, any>({
      url: `/produce/revertProduce`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name ReuseTypesetting
   * @summary 复用大版
   * @request POST:/produce/reuseTypesetting
   */
  reuseTypesetting = (data: ProduceFlowOrder, configs = {}) =>
    request<RObject, any>({
      url: `/produce/reuseTypesetting`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name RecoverArrange
   * @summary 大单状态回滚
   * @request POST:/produce/recoverArrange
   */
  recoverArrange = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/produce/recoverArrange`,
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
   * @request POST:/produce/quoteProduceFlow
   */
  quoteProduceFlow = (data: ProduceFlowOrder, configs = {}) =>
    request<RObject, any>({
      url: `/produce/quoteProduceFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name PushProduceFlow
   * @summary 生产订单推送到仓储系统
   * @request POST:/produce/pushProduceFlow
   */
  pushProduceFlow = (data: string[], configs = {}) =>
    request<JsonNode, any>({
      url: `/produce/pushProduceFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name ProduceList
   * @summary 获取生产大单列表
   * @request POST:/produce/produceList
   */
  produceList = (data: ProduceFlowOrderQo, configs = {}) =>
    request<RPageProduceFlowOrderVo, any>({
      url: `/produce/produceList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name PrintUploadFile
   * @summary printUploadFile
   * @request POST:/produce/printUploadFile
   */
  printUploadFile = (
    query: {
      multipartFiles: File[]
      path: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/produce/printUploadFile`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name PrintCopyFile
   * @summary printCopyFile
   * @request POST:/produce/printCopyFile
   */
  printCopyFile = (data: JsonNode, configs = {}) =>
    request<RObject, any>({
      url: `/produce/printCopyFile`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name PreviewWorkOrder
   * @summary 工单打印/预览
   * @request POST:/produce/previewWorkOrder
   */
  previewWorkOrder = (data: ProduceFlowOrder, configs = {}) =>
    request<RProduceFlowOrderDto, any>({
      url: `/produce/previewWorkOrder`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name OrderNormalView
   * @summary 回显排单
   * @request POST:/produce/orderNormalView
   */
  orderNormalView = (data: BaseList, configs = {}) =>
    request<RProduceArrangeOrderNormalVo, any>({
      url: `/produce/orderNormalView`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name NoPrintUploadFile
   * @summary noPrintUploadFile
   * @request POST:/produce/noPrintUploadFile
   */
  noPrintUploadFile = (
    query: {
      multipartFiles: File[]
      path: string
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/produce/noPrintUploadFile`,
      method: 'POST',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetTypesetBoardData2
   * @summary 获取生产系统看板数据
   * @request POST:/produce/getTypesetBoardData2
   */
  getTypesetBoardData2 = (data: ProduceFlowOrderQo, configs = {}) =>
    request<RObject, any>({
      url: `/produce/getTypesetBoardData2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProductAttrDetails
   * @summary 获取产品属性详情
   * @request POST:/produce/getProductAttrDetails
   */
  getProductAttrDetails = (data: ProduceFlowOrderNoQo, configs = {}) =>
    request<RObject, any>({
      url: `/produce/getProductAttrDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProduceList
   * @summary 批量获取生产大单
   * @request POST:/produce/getProduceList
   */
  getProduceList = (data: string[], configs = {}) =>
    request<RListProduceFlowOrderVo, any>({
      url: `/produce/getProduceList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProduceFlowDetails
   * @summary 获取生产大单详情
   * @request POST:/produce/getProduceFlowDetails
   */
  getProduceFlowDetails = (data: ProduceFlowOrderNoQo, configs = {}) =>
    request<RObject, any>({
      url: `/produce/getProduceFlowDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetNodeList
   * @summary 获取生产大单节点
   * @request POST:/produce/getNodeList
   */
  getNodeList = (data: ProduceFlowOrder, configs = {}) =>
    request<RMapStringFlowNode, any>({
      url: `/produce/getNodeList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetFlowProductCode
   * @summary 获取生产订单货品编号
   * @request POST:/produce/getFlowProductCode
   */
  getFlowProductCode = (configs = {}) =>
    request<RObject, any>({
      url: `/produce/getFlowProductCode`,
      method: 'POST',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetDetails
   * @summary 获取生产大单详情
   * @request POST:/produce/getDetails
   */
  getDetails = (data: ProduceFlowOrder, configs = {}) =>
    request<RProduceFlowOrderDto, any>({
      url: `/produce/getDetails`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetDetailsV2
   * @summary 获取生产大单详情
   * @request POST:/produce/getDetailsV2
   */
  getDetailsV2 = (data: ProduceFlowOrder, configs = {}) =>
    request<RProduceFlowOrderDto, any>({
      url: `/produce/getDetailsV2`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetDetailsList
   * @summary 获取生产大单列表
   * @request POST:/produce/getDetailsList
   */
  getDetailsList = (data: string[], configs = {}) =>
    request<RListProduceFlowOrderVo, any>({
      url: `/produce/getDetailsList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetDesignByNos
   * @summary 根据大单no获取设计单
   * @request POST:/produce/getDesignByNos
   */
  getDesignByNos = (data: string[], configs = {}) =>
    request<RListProduceFlowOrderDesign, any>({
      url: `/produce/getDesignByNos`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name DeleteProduceList
   * @summary 批量删除生产大单
   * @request POST:/produce/deleteProduceList
   */
  deleteProduceList = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/produce/deleteProduceList`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name CopyErpFile
   * @request POST:/produce/copyERPFile
   */
  copyErpFile = (data: CopyERPFileDTO, configs = {}) =>
    request<RObject, any>({
      url: `/produce/copyERPFile`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name CompletePurchase
   * @summary 完成采购
   * @request POST:/produce/completePurchase
   */
  completePurchase = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/produce/completePurchase`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name CompleteProduce
   * @summary 完成生产
   * @request POST:/produce/completeProduce
   */
  completeProduce = (data: ProduceFlowOrderExtra[], configs = {}) =>
    request<RObject, any>({
      url: `/produce/completeProduce`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name CompleteArrange
   * @summary 完成排单
   * @request POST:/produce/completeArrange
   */
  completeArrange = (data: string[], configs = {}) =>
    request<RObject, any>({
      url: `/produce/completeArrange`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name CheckProduceFlow
   * @summary 检查部件
   * @request POST:/produce/checkProduceFlow
   */
  checkProduceFlow = (data: number[], configs = {}) =>
    request<RObject, any>({
      url: `/produce/checkProduceFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name AddTypesettingNo
   * @summary addTypesettingNo
   * @request POST:/produce/addTypesettingNo
   */
  addTypesettingNo = (data: ProduceFlowOrderExtra, configs = {}) =>
    request<RObject, any>({
      url: `/produce/addTypesettingNo`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name QrCodeProduceFlow
   * @summary 大单二维码
   * @request POST:/produce/QrCodeProduceFlow
   */
  qrCodeProduceFlow = (data: ProduceFlowOrderQo, configs = {}) =>
    request<JsonNode, any>({
      url: `/produce/QrCodeProduceFlow`,
      method: 'POST',
      ...configs,
      data: data
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetTypesetBoardCount2
   * @summary 获取生产系统看板数量
   * @request GET:/produce/getTypesetBoardCount2
   */
  getTypesetBoardCount2 = (configs = {}) =>
    request<RArrayNode, any>({
      url: `/produce/getTypesetBoardCount2`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetThirdUserNick
   * @summary 获取生产大单跟单人
   * @request GET:/produce/getThirdUserNick
   */
  getThirdUserNick = (configs = {}) =>
    request<RListProduceFlowOrder, any>({
      url: `/produce/getThirdUserNick`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetStoreName
   * @summary 获取生产大单店铺名称
   * @request GET:/produce/getStoreName
   */
  getStoreName = (configs = {}) =>
    request<RObject, any>({
      url: `/produce/getStoreName`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProductionCount
   * @summary 获取生产系统面板
   * @request GET:/produce/getProductionCount
   */
  getProductionCount = (configs = {}) =>
    request<RProductionCount, any>({
      url: `/produce/getProductionCount`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProductionBoard
   * @summary 获取生产系统看板
   * @request GET:/produce/getProductionBoard
   */
  getProductionBoard = (configs = {}) =>
    request<RMapStringObject, any>({
      url: `/produce/getProductionBoard`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProductTypesetBoard
   * @summary 获取生产系统看板
   * @request GET:/produce/getProductTypesetBoard
   */
  getProductTypesetBoard = (configs = {}) =>
    request<RMapStringObject, any>({
      url: `/produce/getProductTypesetBoard`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProduceProdName
   * @summary 获取生产货品名称
   * @request GET:/produce/getProduceProdName
   */
  getProduceProdName = (configs = {}) =>
    request<RObject, any>({
      url: `/produce/getProduceProdName`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetProdName
   * @summary 获取生产订单货品名称
   * @request GET:/produce/getProdName
   */
  getProdName = (configs = {}) =>
    request<RObject, any>({
      url: `/produce/getProdName`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetFlowStatus
   * @summary 获取生产状态
   * @request GET:/produce/getFlowStatus
   */
  getFlowStatus = (configs = {}) =>
    request<RObject, any>({
      url: `/produce/getFlowStatus`,
      method: 'GET',
      ...configs
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name GetDesignByFlowNo
   * @summary 根据大单号获取设计单
   * @request GET:/produce/getDesignByFlowNo
   */
  getDesignByFlowNo = (
    query: {
      order: ProduceFlowOrder
    },
    configs = {}
  ) =>
    request<RObject, any>({
      url: `/produce/getDesignByFlowNo`,
      method: 'GET',
      ...configs,
      params: query
    })
  /**
   * No description
   *
   * @tags 生产大单模块
   * @name DownloadPdf
   * @summary downloadPDF
   * @request GET:/produce/downloadPDF/{id}/{fileNO}
   */
  downloadPdf = (configs = {}) =>
    request<string[], any>({
      url: `/produce/downloadPDF/${id}/${fileNo}`,
      method: 'GET',
      ...configs
    })
}

export default new ProduceAPI()
